# 2.2 API Development with FastAPI

## Why an FDE Needs This

FastAPI is the standard Python web framework for production AI and enterprise integration backends. Built on **Starlette** (async ASGI performance) and **Pydantic v2** (strict runtime validation), it turns standard Python type hints into request parsing, automatic error messages, and interactive **OpenAPI/Swagger documentation** (`/docs`) out of the box—letting an FDE ship reliable customer-facing APIs, ML inference services, and streaming LLM gateways rapidly.

---

## Core Topics Checklist

- **FastAPI Philosophy & Setup:** Starlette + Pydantic foundation, automatic `/docs` (Swagger UI) & `/redoc`, running with `uvicorn`
- **Routing & Parameters:** `@app.get/post/put/patch/delete`, `Path(...)`, `Query(...)`, request bodies, `HTTPException`
- **Pydantic v2 Deep Dive:** `BaseModel`, `Annotated`, `Field`, `Literal`, `EmailStr`, `@field_validator`, `@model_validator`, `@computed_field`, nested models, `model_dump(exclude_unset=True)`
- **CRUD & Model-Serving Architecture:** Partial updates with `@computed_field` recomputation, `response_model`, modular folder structure (`app.py`, `schema/`, `model/`, `config/`), `/health` & `/predict` endpoints
- **Enterprise FDE Features:** `Depends(...)` dependency injection, middleware (CORS, timing/logging), `async def` vs `def` concurrency, `StreamingResponse` (SSE), and basic WebSockets

---

## 1. Setup & Your First FastAPI Service

```bash
pip install "fastapi[standard]" pydantic[email] uvicorn
uvicorn main:app --reload --port 8000
```

Once running, open:
- `http://127.0.0.1:8000/docs` — Interactive **Swagger UI** to test every endpoint in the browser
- `http://127.0.0.1:8000/openapi.json` — Machine-readable schema consumed by SDK generators and LLM tool integrations

```python
from fastapi import FastAPI

app = FastAPI(title="Clinic API", version="1.0.0")


@app.get("/")
def home() -> dict[str, str]:
    return {"message": "Patient & Inference API"}
```

---

## 2. Path Parameters, Query Parameters & `HTTPException`

Use **`Path(...)`** for required resource identifiers and **`Query(...)`** for optional sorting/filtering/pagination. Raise **`HTTPException`** for expected client errors (`400`, `404`) so FastAPI returns structured JSON errors instead of `500` tracebacks.

```python
from typing import Literal
from fastapi import FastAPI, HTTPException, Path, Query

app = FastAPI()

PATIENTS = {
    "P001": {"name": "Ananya", "city": "Mumbai", "height": 1.65, "weight": 62.0, "bmi": 22.77},
    "P002": {"name": "Rohan", "city": "Delhi", "height": 1.78, "weight": 92.0, "bmi": 29.04},
}


@app.get("/patients/{patient_id}")
def get_patient(
    patient_id: str = Path(..., description="ID of the patient", example="P001"),
):
    if patient_id not in PATIENTS:
        raise HTTPException(status_code=404, detail="Patient not found")
    return PATIENTS[patient_id]


@app.get("/patients")
def sort_patients(
    sort_by: Literal["height", "weight", "bmi"] = Query(..., description="Numeric field to sort on"),
    order: Literal["asc", "desc"] = Query("asc", description="Sort direction"),
):
    reverse = order == "desc"
    return sorted(PATIENTS.values(), key=lambda p: p[sort_by], reverse=reverse)
```

---

## 3. Pydantic v2 Deep Dive (Validation at the Edge)

In enterprise deployments, messy client payloads and upstream data bugs must fail immediately at the API boundary with clear `422` diagnostics—never deep inside a database query or model call.

### Field Constraints, Nested Models, Validators & Computed Fields

```python
from typing import Annotated, Dict, List, Literal, Optional
from pydantic import (
    AnyUrl,
    BaseModel,
    EmailStr,
    Field,
    computed_field,
    field_validator,
    model_validator,
)


class Address(BaseModel):
    city: str
    state: str
    pin: str = Field(..., min_length=6, max_length=6)


class Patient(BaseModel):
    id: Annotated[str, Field(..., description="Unique patient ID", examples=["P001"])]
    name: Annotated[str, Field(..., max_length=50, description="Full name")]
    email: EmailStr
    linkedin_url: Optional[AnyUrl] = None
    age: Annotated[int, Field(..., gt=0, lt=120)]
    gender: Literal["male", "female", "other"]
    weight: Annotated[float, Field(..., gt=0, strict=True, description="Weight in kg")]
    height: Annotated[float, Field(..., gt=0, lt=2.5, description="Height in meters")]
    allergies: Annotated[Optional[List[str]], Field(default=None, max_length=5)]
    contact_details: Dict[str, str]
    address: Address

    # 1. Field Validator: normalize & enforce business rules on a single field
    @field_validator("email")
    @classmethod
    def check_allowed_domain(cls, value: str) -> str:
        allowed = {"hdfc.com", "icici.com", "clinic.org"}
        domain = value.split("@")[-1].lower()
        if domain not in allowed:
            raise ValueError(f"Unsupported email domain: {domain}")
        return value.lower()

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        return value.strip().title()

    # 2. Model Validator: cross-field rule after all fields are parsed
    @model_validator(mode="after")
    def require_emergency_for_seniors(self) -> "Patient":
        if self.age > 60 and "emergency" not in self.contact_details:
            raise ValueError("Patients over 60 must include an 'emergency' contact")
        return self

    # 3. Computed Field: derived automatically & included in model_dump() / JSON
    @computed_field
    @property
    def bmi(self) -> float:
        return round(self.weight / (self.height ** 2), 2)

    @computed_field
    @property
    def verdict(self) -> str:
        if self.bmi < 18.5:
            return "Underweight"
        if self.bmi < 25:
            return "Normal"
        if self.bmi < 30:
            return "Overweight"
        return "Obese"
```

### Serialization Controls

- `patient.model_dump(exclude={"id"})` — omit keys you store separately (e.g., dict key or DB primary key).
- `patient_update.model_dump(exclude_unset=True)` — return **only the fields the client actually sent**, preserving `None` if explicitly provided while ignoring omitted fields (essential for `PUT`/`PATCH` partial updates).

---

## 4. Full CRUD: `POST`, Partial `PUT`/`PATCH` & `DELETE`

A subtle bug when updating models with `@computed_field` is updating `weight` in a dictionary without recomputing `bmi` and `verdict`. The clean FastAPI pattern is:

1. Accept an optional-fields **`PatientUpdate`** schema for updates.
2. Dump with `exclude_unset=True` and merge into the stored record.
3. **Re-instantiate the full `Patient(...)` model** so all validators and `@computed_field` properties recompute before saving.

```python
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
from typing import Annotated, Optional

app = FastAPI()
DB: dict[str, dict] = {}


class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[Annotated[int, Field(gt=0, lt=120)]] = None
    weight: Optional[Annotated[float, Field(gt=0)]] = None
    height: Optional[Annotated[float, Field(gt=0, lt=2.5)]] = None


@app.post("/patients", status_code=status.HTTP_201_CREATED)
def create_patient(patient: Patient):
    if patient.id in DB:
        raise HTTPException(status_code=400, detail="Patient already exists")
    DB[patient.id] = patient.model_dump(exclude={"id"})
    return {"message": "Patient created", "id": patient.id}


@app.patch("/patients/{patient_id}")
def update_patient(patient_id: str, payload: PatientUpdate):
    if patient_id not in DB:
        raise HTTPException(status_code=404, detail="Patient not found")

    merged = {**DB[patient_id], **payload.model_dump(exclude_unset=True), "id": patient_id}
    revalidated = Patient(**merged)  # triggers validators + recomputes bmi & verdict
    DB[patient_id] = revalidated.model_dump(exclude={"id"})
    return {"message": "Patient updated", "data": DB[patient_id]}


@app.delete("/patients/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient(patient_id: str):
    if patient_id not in DB:
        raise HTTPException(status_code=404, detail="Patient not found")
    del DB[patient_id]
```

::: info From In-Memory / JSON Files to PostgreSQL
Storing data in a dict or `patients.json` works for local demos, but breaks under concurrent requests or container restarts. In **Modules 2.4 & 2.5**, you will replace `DB` with a **PostgreSQL + SQLAlchemy** repository injected cleanly via `Depends(...)`.
:::

---

## 5. Production Project Layout & Serving ML/AI Models

Real services outgrow a single `main.py`. Split routes, schemas, configuration, and inference logic into dedicated packages:

```text
insurance-api/
├── app.py                  # FastAPI instance, routes, health check
├── requirements.txt
├── config/
│   └── city_tier.py        # Static reference mappings / settings
├── schema/
│   ├── user_input.py       # Pydantic input schema + @computed_field feature prep
│   └── prediction_response.py  # Output response_model
└── model/
    ├── model.pkl           # Serialized model loaded once at startup
    └── predict.py          # MODEL_VERSION, predict_output()
```

### Feature Engineering in Pydantic + `response_model` + `/health`

```python
# app.py
from fastapi import FastAPI, HTTPException
from schema.user_input import UserInput
from schema.prediction_response import PredictionResponse
from model.predict import MODEL_VERSION, model, predict_output

app = FastAPI(title="Insurance Risk API", version=MODEL_VERSION)


@app.get("/")
def home():
    return {"message": "Insurance Premium Prediction API"}


@app.get("/health")
def health_check():
    """Machine-readable readiness probe for Docker / Azure / Load Balancers."""
    return {
        "status": "OK" if model is not None else "DEGRADED",
        "version": MODEL_VERSION,
        "model_loaded": model is not None,
    }


@app.post("/predict", response_model=PredictionResponse)
def predict_premium(data: UserInput):
    # UserInput already normalized city and computed bmi, age_group, lifestyle_risk, city_tier
    features = {
        "bmi": data.bmi,
        "age_group": data.age_group,
        "lifestyle_risk": data.lifestyle_risk,
        "city_tier": data.city_tier,
        "income_lpa": data.income_lpa,
        "occupation": data.occupation,
    }
    try:
        return predict_output(features)  # returns dict matching PredictionResponse
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
```

::: warning Gotcha: `response_model` vs. Returning `JSONResponse`
If an endpoint declares `response_model=PredictionResponse` but returns `JSONResponse(content=...)` directly, **FastAPI bypasses `response_model` validation and field filtering**. Always return a plain `dict` or `PredictionResponse` instance when you want FastAPI to validate and serialize the output contract automatically.
:::

---

## 6. Essential Enterprise FDE Patterns

### A. Dependency Injection with `Depends(...)`

Use `Depends` for shared resources—database sessions, API key / JWT verification, or configuration—so endpoints stay thin and easy to unit-test with `app.dependency_overrides`:

```python
from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()


def verify_api_key(x_api_key: str = Header(...)) -> str:
    if x_api_key != "secret-client-key":
        raise HTTPException(status_code=401, detail="Invalid API key")
    return x_api_key


@app.get("/secure-data")
def get_secure_data(api_key: str = Depends(verify_api_key)):
    return {"status": "authorized"}
```

### B. Middleware (CORS & Request Timing)

When a separate frontend (React, Next.js, Streamlit) calls your FastAPI backend across origins, configure `CORSMiddleware` and add a timing/request-ID middleware for observability:

```python
import time
import uuid
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.clientdomain.com", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_timing_and_request_id(request: Request, call_next):
    start = time.perf_counter()
    req_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    response = await call_next(request)
    response.headers["X-Request-ID"] = req_id
    response.headers["X-Process-Time-Ms"] = f"{(time.perf_counter() - start) * 1000:.2f}"
    return response
```

### C. `async def` vs. `def` Concurrency Rule

- Use **`async def`** only when awaiting non-blocking async I/O (`httpx.AsyncClient`, `asyncpg`, `AsyncAzureOpenAI`).
- Use **plain `def`** for synchronous blocking calls (`requests.post`, `psycopg2`, `pickle` / `scikit-learn` CPU inference)—FastAPI runs plain `def` routes in an **AnyIO worker threadpool** so they don't freeze the entire event loop!
- **Never** call `time.sleep()` or synchronous `requests.get()` inside an `async def` route.

### D. Streaming Responses (LLM Token Streaming) & WebSockets

For AI agents and chat interfaces where waiting 6 seconds for a full response feels broken, stream tokens via Server-Sent Events (`StreamingResponse`) or use WebSockets for bidirectional audio/chat:

```python
import asyncio
from fastapi import FastAPI, WebSocket
from fastapi.responses import StreamingResponse

app = FastAPI()


async def token_generator(prompt: str):
    for token in ["Processing ", "your ", "request: ", prompt, "\n"]:
        yield f"data: {token}\n\n"
        await asyncio.sleep(0.1)


@app.get("/stream")
async def stream_answer(prompt: str):
    return StreamingResponse(token_generator(prompt), media_type="text/event-stream")


@app.websocket("/ws/chat")
async def websocket_chat(ws: WebSocket):
    await ws.accept()
    while True:
        msg = await ws.receive_text()
        await ws.send_text(f"Echo: {msg}")
```

---

## Practice Questions

### Q1. You add an `async def predict(...)` endpoint in FastAPI that calls a blocking 400ms `requests.post(...)` to an external CRM. Under 20 concurrent users, total latency balloons to ~8 seconds. Why, and how do you fix it?
::: details Show Answer
Calling synchronous blocking I/O (`requests.post`) inside an `async def` coroutine blocks the single asyncio event loop thread—every other request waits sequentially in line (`20 × 400ms = 8s`).

**Two clean fixes:**
1. Switch the HTTP call to `await httpx.AsyncClient().post(...)` inside `async def`, **or**
2. Change the route signature to synchronous `def predict(...)` so FastAPI automatically offloads it to the worker threadpool.
:::

### Q2. In a `PATCH /patients/{id}` route, why shouldn't you use `payload.model_dump()` without `exclude_unset=True`, and why should you re-construct `Patient(**merged)` afterward?
::: details Show Answer
1. Without `exclude_unset=True`, every optional field on `PatientUpdate` that the client omitted would serialize as its default `None` and **overwrite existing database values with `None`**.
2. Re-constructing `Patient(**merged)` runs cross-field `@model_validator` checks against the combined state and automatically **recomputes `@computed_field` properties** (like `bmi` and `verdict`) when `weight` or `height` changed.
:::

### Q3. Why expose `/health` separately from `/` when deploying a FastAPI ML container?
::: details Show Answer
Container orchestrators (Azure Container Apps, Kubernetes, AWS ECS/ALB) poll `/health` on tight intervals to verify both that the web process responds (`200 OK`) **and** that critical dependencies (loaded `model.pkl`, model version, or DB connection) are ready before sending production traffic.
:::

---

**Next:** [Phase 2 Overview & Syllabus →](/roadmap/phase-02-backend-apis-databases/) *(Module 2.3 API Integration coming next)*
