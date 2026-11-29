# 2.1 HTTP & Networking Basics

## Why an FDE Needs This

Every system you integrate or deploy as a Forward Deployed Engineer—CRM connectors, RAG pipelines, LLM gateways, webhooks, frontend apps, and microservice backends—communicates over **HTTP/HTTPS**. When a client integration fails in production with a `422`, `429`, `502`, or connection timeout, understanding DNS, ports, headers, HTTP methods, and status codes lets you diagnose the issue in minutes instead of guessing.

---

## Core Topics Checklist

- **API Fundamentals:** Client/server architecture, why systems expose APIs (decoupling, contract-driven integration, serving ML/LLM capabilities)
- **URL & Networking:** DNS resolution, IP addresses, ports (`80`, `443`, `8000`, `5432`), `127.0.0.1` vs `0.0.0.0`, HTTPS/TLS
- **HTTP Anatomy:** Request line, headers, body, response status line
- **HTTP Methods:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE` (safety and idempotency)
- **Status Codes:** `2xx`, `3xx`, `4xx`, `5xx` (especially `200`, `201`, `400`, `401`, `403`, `404`, `422`, `429`, `500`, `502/503`)
- **Payloads & Auth Transport:** JSON, `Content-Type`, query params vs path params vs body, cookies vs `Authorization` headers
- **REST Architecture:** Resource modeling (`/patients/{id}`) vs action endpoints (`/predict`, `/health`)

---

## 1. What an API Is & The Request–Response Cycle

An **API (Application Programming Interface)** is a typed contract between two pieces of software: one side exposes capabilities over predictable endpoints, and the other consumes them without needing to know how data is stored or how a model computes its result internally.

Think of a service boundary like a restaurant:

- **Client (Customer):** Streamlit UI, React app, cron script, or another backend service.
- **API / HTTP Layer (Waiter):** Carries a structured request to the server and brings back a structured response + status code.
- **Server / Database / Model (Kitchen):** Queries PostgreSQL, runs an ML/LLM pipeline, and returns results.

```mermaid
sequenceDiagram
    participant Client as Client (UI / Script / curl)
    participant DNS as DNS + TLS
    participant API as Backend API (:8000)
    participant Store as DB or ML Model

    Client->>DNS: Resolve api.example.com -> IP:443
    Client->>API: POST /predict (JSON + Headers)
    API->>API: Validate schema (Pydantic)
    API->>Store: Query / Run inference
    Store-->>API: Prediction + probabilities
    API-->>Client: 200 OK (JSON Response)
```

---

## 2. Anatomy of an HTTP Request & Response

Every HTTP exchange is plain structured text (encrypted inside TLS when using `https://`).

### HTTP Request

```http
POST /patients?sort_by=bmi&order=desc HTTP/1.1
Host: api.clinic.internal:8000
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
Accept: application/json

{
  "name": "Asha Verma",
  "age": 34,
  "city": "Mumbai"
}
```

| Part | Purpose | Common FDE Examples |
| :--- | :--- | :--- |
| **Method + Target** | Verb + path + query string | `GET /patients/P001`, `POST /predict` |
| **Headers** | Metadata about auth, format, tracing | `Authorization`, `Content-Type`, `X-Request-ID` |
| **Body** | Optional payload (`POST`, `PUT`, `PATCH`) | JSON payload, multipart file upload |

### HTTP Response

```http
HTTP/1.1 201 Created
Content-Type: application/json
X-Request-ID: req_9a81f2c

{
  "message": "Patient created successfully",
  "id": "P006"
}
```

---

## 3. HTTP Methods & Idempotency

Choosing the right HTTP verb makes APIs predictable and determines whether automatic client retries are safe.

| Method | Purpose | Request Body? | Safe? | Idempotent? | Typical Success Code |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **`GET`** | Read a resource or list | No | Yes | Yes | `200 OK` |
| **`POST`** | Create a resource or trigger computation (`/predict`) | Yes | No | **No** | `201 Created` or `200 OK` |
| **`PUT`** | Replace/update a full resource at a known ID | Yes | No | Yes | `200 OK` |
| **`PATCH`** | Partially update fields on an existing resource | Yes | No | Usually yes | `200 OK` |
| **`DELETE`** | Remove a resource | Usually no | No | Yes | `200 OK` or `204 No Content` |

::: tip Why Idempotency Matters in Enterprise Integrations
An **idempotent** operation produces the same server state if called once or five times (e.g., `DELETE /patients/P006` or `PUT /patients/P006`). Calling `POST /orders` twice on a network timeout creates **duplicate records** unless you pass an `Idempotency-Key` header.
:::

---

## 4. HTTP Status Codes You Must Know Cold

| Code | Meaning | When to Return / How to Debug |
| :---: | :--- | :--- |
| **`200`** | **OK** | Standard success (`GET`, `PUT`/`PATCH`, `/predict`). |
| **`201`** | **Created** | Resource created successfully (`POST /create`). |
| **`204`** | **No Content** | Success with empty response body (common for `DELETE`). |
| **`301` / `302`** | **Redirect** | URL moved permanently / temporarily (e.g., `http://` -> `https://`). |
| **`400`** | **Bad Request** | Client sent logically invalid request (e.g., duplicate patient ID, invalid sort field). |
| **`401`** | **Unauthorized** | Missing, expired, or invalid credentials/token. |
| **`403`** | **Forbidden** | Authenticated identity does not have permission for this resource/tenant. |
| **`404`** | **Not Found** | Endpoint or resource ID does not exist (`patient_id` missing). |
| **`422`** | **Unprocessable Entity** | JSON syntax is valid, but **schema/type validation failed** (FastAPI + Pydantic default). |
| **`429`** | **Too Many Requests** | Rate limit hit (respect `Retry-After` header with backoff). |
| **`500`** | **Internal Server Error** | Unhandled exception inside your backend code. |
| **`502` / `503`** | **Bad Gateway / Unavailable** | Reverse proxy/load balancer cannot reach upstream app, or server is overloaded. |

---

## 5. Path Params vs. Query Params vs. Request Body

Know where data belongs in an HTTP request:

- **Path Parameters (`/patients/{patient_id}`):** Identify **which specific resource** you are acting on. Required by the route structure.
- **Query Parameters (`/patients/sort?sort_by=bmi&order=desc`):** Control **filtering, sorting, pagination, or search options**. Optional by default (unless explicitly required).
- **Request Body (JSON):** Send **structured or sensitive creation/update/inference payloads** (never put passwords, API keys, or large objects in URL query strings—URLs get logged in proxies and browser history).

---

## 6. DNS, Ports, HTTPS, Cookies & `localhost` vs. `0.0.0.0`

### DNS & Ports

1. **DNS (Domain Name System):** Translates human hostnames (`api.company.com`) to IP addresses (`34.226.152.22`).
2. **Ports:** Route traffic to a specific process on that machine:
   - `80`: Plain HTTP
   - `443`: HTTPS (HTTP inside TLS encryption)
   - `8000`: Common local/container FastAPI (`uvicorn`) port
   - `5432`: PostgreSQL, `6379`: Redis

### `127.0.0.1` (`localhost`) vs. `0.0.0.0`

- Binding a server to `127.0.0.1:8000` means **only processes on the same machine** can reach it.
- Binding inside a Docker container or cloud VM requires `--host 0.0.0.0 --port 8000` so external/container-bridge traffic on port `8000` can connect (along with cloud firewall/Security Group rules allowing that port).

### HTTPS/TLS & Auth Transport

- **HTTPS** encrypts the URL path, headers, and body in transit (only DNS/hostname SNI and IP/port remain visible on the wire) and verifies server identity via X.509 certificates.
- **Cookies** are automatically sent by browsers on matching domains (`HttpOnly`, `Secure`, `SameSite` flags—good for web app sessions).
- **Bearer Tokens / API Keys (`Authorization: Bearer <token>`)** are sent explicitly in headers—standard for service-to-service APIs, mobile clients, and FDE integrations.

---

## 7. Quick Debugging with `curl`

Before blaming your frontend or integration SDK, verify the HTTP contract directly with `curl`:

```bash
# Inspect status code, response headers, and JSON body
curl -i "http://localhost:8000/patients/P001"

# Send a JSON POST request
curl -i -X POST "http://localhost:8000/predict" \
  -H "Content-Type: application/json" \
  -d '{"age": 32, "weight": 70.0, "height": 1.75, "income_lpa": 12.0, "smoker": false, "city": "Mumbai", "occupation": "private_job"}'
```

---

## Practice Questions

### Q1. You deploy a FastAPI service inside a Docker container on an Azure/AWS VM using `uvicorn app:app --host 127.0.0.1 --port 8000`, open port `8000` in the cloud firewall, and hit `http://<public-ip>:8000/health`—but connections hang or refuse. Why?
::: details Show Answer
Binding to `127.0.0.1` restricts Uvicorn to the container's internal loopback interface, so traffic arriving over the Docker bridge or host network interface is dropped before reaching Uvicorn. Fix it by running with `--host 0.0.0.0 --port 8000`.
:::

### Q2. Why does FastAPI return `422 Unprocessable Entity` instead of `400 Bad Request` when a client sends `{"age": "not-a-number"}`?
::: details Show Answer
The HTTP request and JSON syntax itself are well-formed (so the server could parse it), but the payload violates the API's Pydantic data schema (`age` must be an integer). FastAPI reserves `422` for schema/validation errors and lets your route raise `400` for business-rule errors (such as trying to create a duplicate patient ID).
:::

### Q3. Why is `PUT /patients/P001` safe for an automated client retry on timeout, whereas `POST /patients` is not?
::: details Show Answer
`PUT` is **idempotent**: overwriting `P001` with the same state twice leaves a single patient `P001` with identical fields. `POST /patients` without an idempotency key or unique constraint can create duplicate records if the first request succeeded on the server right before the network response timed out.
:::

---

**Next:** [2.2 API Development with FastAPI →](/roadmap/phase-02-backend-apis-databases/02-api-development-with-fastapi)
