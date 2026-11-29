# 1.2 Intermediate Python & OOP

## Why an FDE Needs This

Production AI backends (FastAPI, Pydantic, LangGraph, MCP servers) rely heavily on **type hints, Pydantic models, OOP abstractions, decorators, context managers, and `async/await`**. Knowing how these work lets you swap LLM providers, validate messy customer payloads at the edge, and make concurrent API calls without blocking.

---

## Core Topics Checklist

- **OOP:** classes/objects, `__init__`, instance vs. class attributes, inheritance, encapsulation, polymorphism, abstract base classes (`abc.ABC`)
- **Modern Python Data Modeling:** Type hints, `@dataclass`, **Pydantic** (`BaseModel`, field validation, serialization)
- **Pythonic Internals:** Iterators & generators (`yield`), decorators, context managers (`__enter__`/`__exit__`, `@contextmanager`)
- **Concurrency:** `async`/`await`, `asyncio.gather`, threading vs. multiprocessing

---

## Key Patterns for Production AI

### 1. Abstract Interfaces for Client Connectors (OOP + Polymorphism)

When an enterprise client asks to switch from one vector store or CRM to another, clean OOP interfaces keep business logic decoupled:

```python
from abc import ABC, abstractmethod


class DocumentSource(ABC):
    @abstractmethod
    def fetch_documents(self, query: str) -> list[str]:
        """Retrieve relevant documents from a backend store."""


class SharePointSource(DocumentSource):
    def fetch_documents(self, query: str) -> list[str]:
        return [f"SharePoint hit for: {query}"]


class S3Source(DocumentSource):
    def fetch_documents(self, query: str) -> list[str]:
        return [f"S3 hit for: {query}"]
```

### 2. Pydantic Validation at System Boundaries

Use **Pydantic** whenever data crosses an API boundary or comes back from an LLM:

```python
from pydantic import BaseModel, Field


class TicketAnalysis(BaseModel):
    ticket_id: str
    severity: int = Field(ge=1, le=5)
    category: str
    requires_human_review: bool = False


payload = TicketAnalysis(ticket_id="INC-402", severity=4, category="auth-outage")
print(payload.model_dump_json())
```

### 3. `async`/`await` for Concurrent I/O vs. Multiprocessing for CPU

* **`async/await` (or Threading):** Best for **I/O-bound** work—calling Azure OpenAI, querying PostgreSQL, fetching 20 URLs concurrently.
* **`multiprocessing`:** Best for **CPU-bound** work—parsing huge PDFs, local embedding math, or image processing that would otherwise hit Python's GIL.

```python
import asyncio


async def fetch_chunk_embedding(chunk_id: int) -> str:
    await asyncio.sleep(0.1)  # simulates non-blocking network call
    return f"vec_{chunk_id}"


async def embed_batch() -> list[str]:
    tasks = [fetch_chunk_embedding(i) for i in range(5)]
    return await asyncio.gather(*tasks)  # runs concurrently (~0.1s total, not 0.5s)
```

---

## Practice Questions

### Q1. When should you choose `@dataclass` vs. Pydantic `BaseModel`?
::: details Show Answer
- Use **`@dataclass`** for lightweight internal data containers where inputs are already trusted and you want zero third-party overhead.
- Use **Pydantic `BaseModel`** at external boundaries (FastAPI request/response schemas, environment configs, LLM structured outputs, ETL ingestion) where runtime type coercion, strict validation, and JSON schema export matter.
:::

### Q2. Why does a generator (`yield`) matter when ingesting 10 GB of enterprise documents for RAG?
::: details Show Answer
A function returning a `list` loads all 10 GB into RAM before processing starts (risking Out-Of-Memory crashes). A **generator (`yield`)** streams one document or chunk at a time in **`O(1)` memory**, letting you chunk, embed, and upsert incrementally.
:::

### Q3. An engineer runs `time.sleep(2)` inside an `async def` FastAPI endpoint. What happens under 50 concurrent requests?
::: details Show Answer
`time.sleep(2)` is **blocking synchronous I/O**—it freezes the entire event loop so all 50 requests execute serially (~100 seconds total). Inside `async def`, always use non-blocking equivalents (`await asyncio.sleep(2)`, `httpx.AsyncClient`, async DB drivers).
:::
