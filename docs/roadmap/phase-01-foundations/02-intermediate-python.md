# 1.2 Intermediate Python & OOP

## Why an FDE Needs This

Production AI backends (FastAPI, Pydantic, LangGraph, MCP servers) rely heavily on **clean OOP abstractions, `@property` / dunder methods, type hints, Pydantic models, decorators, context managers, generators, and `async/await`**. Mastering these lets you swap enterprise connectors cleanly, validate messy client payloads at system boundaries, stream massive files without OOM crashes, and make concurrent API calls without blocking.

---

## Core Topics Checklist

- **OOP Foundations:** Classes & objects, `__init__`, `self`, instance vs. class attributes, encapsulation (`_protected`, `__private`)
- **Methods & Properties:** Instance methods, `@classmethod` (factory constructors), `@staticmethod`, `@property` getters & setters
- **Inheritance & Polymorphism:** Single/multiple inheritance, `super()`, Method Resolution Order (MRO), abstract base classes (`abc.ABC`)
- **Dunder (Magic) Methods:** `__repr__`, `__str__`, `__len__`, `__eq__`, `__call__`, operator overloading
- **Modern Data Modeling:** Type hints, `@dataclass`, **Pydantic** (`BaseModel`, field validation, serialization)
- **Pythonic Internals:** Iterators & generators (`yield`), custom decorators (`functools.wraps`), context managers (`__enter__`/`__exit__`, `@contextmanager`)
- **Concurrency:** `async`/`await`, `asyncio.gather`, threading vs. multiprocessing

---

## 1. OOP Core: `self`, Class vs. Instance Attributes, `@classmethod`, `@staticmethod` & `@property`

```python
class APIClient:
    # Class attribute: shared across all instances unless shadowed
    default_timeout_s: float = 10.0

    def __init__(self, base_url: str, api_key: str) -> None:
        # Instance attributes: unique per object
        self.base_url = base_url.rstrip("/")
        self._api_key = api_key  # Single underscore = internal/protected by convention

    @property
    def masked_key(self) -> str:
        """Read-only computed property so secrets never leak in logs."""
        return f"***{self._api_key[-4:]}"

    @classmethod
    def from_env(cls, env_dict: dict[str, str]) -> "APIClient":
        """Alternative constructor using @classmethod."""
        return cls(base_url=env_dict["API_URL"], api_key=env_dict["API_KEY"])

    @staticmethod
    def is_valid_url(url: str) -> bool:
        """Utility bound to the class namespace without needing `self` or `cls`."""
        return url.startswith(("http://", "https://"))
```

::: warning Class vs. Instance Attribute Trap
Never mutate a **mutable class attribute** (like `items = []` defined directly inside `class Foo:`) via `self.items.append(...)`—every instance of `Foo` will share that single list! Define mutable per-object state inside `__init__`.
:::

---

## 2. Inheritance, `super()`, Polymorphism (`abc.ABC`) & Dunder Methods

When an enterprise client switches from SharePoint to S3—or asks for custom collection objects—combine **inheritance (`super()`)**, **abstract interfaces (`abc.ABC`)**, and **dunder methods**:

```python
from abc import ABC, abstractmethod


class DocumentSource(ABC):
    def __init__(self, tenant_id: str) -> None:
        self.tenant_id = tenant_id

    @abstractmethod
    def fetch_documents(self, query: str) -> list[str]:
        """Retrieve relevant documents from a backend store."""


class SharePointSource(DocumentSource):
    def __init__(self, tenant_id: str, site_name: str) -> None:
        super().__init__(tenant_id)  # Delegate base initialization cleanly
        self.site_name = site_name

    def fetch_documents(self, query: str) -> list[str]:
        return [f"[{self.tenant_id}/{self.site_name}] hit for: {query}"]


class DocumentBatch:
    def __init__(self, docs: list[str]) -> None:
        self.docs = docs

    def __repr__(self) -> str:
        return f"DocumentBatch(count={len(self.docs)})"

    def __len__(self) -> int:
        return len(self.docs)  # Enables len(batch)

    def __eq__(self, other: object) -> bool:
        return isinstance(other, DocumentBatch) and self.docs == other.docs
```

---

## 3. `@dataclass` vs. Pydantic `BaseModel`

Use **`@dataclass`** for lightweight internal domain objects, and **`BaseModel`** whenever data crosses an external boundary (HTTP JSON, LLM tool calls, `.env` configs):

```python
from dataclasses import dataclass
from pydantic import BaseModel, Field


@dataclass
class Chunk:
    doc_id: str
    text: str
    token_count: int


class TicketAnalysis(BaseModel):
    ticket_id: str
    severity: int = Field(ge=1, le=5)
    category: str
    requires_human_review: bool = False


payload = TicketAnalysis(ticket_id="INC-402", severity=4, category="auth-outage")
print(payload.model_dump_json())
```

---

## 4. Decorators, Context Managers & Generators (`yield`)

### Custom Timing Decorator (`functools.wraps`)

Always apply `@functools.wraps(fn)` inside decorators so FastAPI / `pytest` / debuggers still see the wrapped function's original name, docstring, and signature:

```python
import functools
import time


def log_latency(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            elapsed_ms = (time.perf_counter() - start) * 1000
            print(f"{fn.__name__} took {elapsed_ms:.1f}ms")

    return wrapper
```

### Context Managers (`@contextmanager`)

Guarantees cleanup (`finally`) even if an exception is raised inside the `with` block:

```python
from contextlib import contextmanager


@contextmanager
def managed_session(name: str):
    print(f"Opening {name}")
    try:
        yield {"session": name}
    finally:
        print(f"Closing {name}")


with managed_session("pg_pool") as s:
    print(s["session"])
```

### Lazy Generators (`yield`) for Large Ingestion Pipelines

Instead of loading a 10 GB JSONL export into RAM as a `list`, `yield` one line at a time in **`O(1)` memory**:

```python
def stream_lines(path: str):
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            stripped = line.strip()
            if stripped:
                yield stripped
```

---

## 5. `async`/`await` for Concurrent I/O vs. Multiprocessing for CPU

- **`async/await` (or Threading):** Best for **I/O-bound** work—calling Azure OpenAI, querying PostgreSQL, fetching 20 URLs concurrently.
- **`multiprocessing`:** Best for **CPU-bound** work—parsing huge PDFs, local embedding math, or image processing that would otherwise hit Python's GIL.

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

### Q3. What happens if you write a custom FastAPI auth/timing decorator without `@functools.wraps(func)`?
::: details Show Answer
Without `@functools.wraps(func)`, the decorated function loses its original `__name__`, docstring, and parameter signature (`inspect.signature` sees `*args, **kwargs`), which breaks FastAPI's OpenAPI documentation generation and dependency inspection.
:::

### Q4. An engineer runs `time.sleep(2)` inside an `async def` FastAPI endpoint. What happens under 50 concurrent requests?
::: details Show Answer
`time.sleep(2)` is **blocking synchronous I/O**—it freezes the entire event loop so all 50 requests execute serially (~100 seconds total). Inside `async def`, always use non-blocking equivalents (`await asyncio.sleep(2)`, `httpx.AsyncClient`, async DB drivers).
:::

---

**Next:** [1.3 Data Structures, Algorithms & Complexity →](/roadmap/phase-01-foundations/03-data-structures-and-complexity)
