# LLD Foundations, Design Patterns & Concurrency

## Why an FDE Needs This

Low-Level Design (LLD) tests whether you can translate messy product requirements into **clean, extensible, thread-safe Python classes** rather than spaghetti `if/elif` chains. For an FDE, patterns like **Strategy** (swapping chunkers/LLM providers), **Factory** (building tenant connectors), **Adapter** (normalizing Salesforce vs. HubSpot APIs), and **Decorator** (adding retries/caching) appear in real codebases every single day.

---

## Core Topics Checklist

- **OOP Class Relationships:** Association, Aggregation, Composition, Dependency (`has-a` vs. `is-a`)
- **Design Principles:** **DRY**, **YAGNI**, **KISS**, and **SOLID** (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion)
- **Creational Patterns in Python:** Singleton, **Factory Method**, Abstract Factory, **Builder**, Prototype
- **Structural Patterns in Python:** **Adapter**, **Decorator**, **Facade**, **Proxy**, Composite
- **Behavioral Patterns in Python:** **Strategy**, **Observer**, Command, **State**, **Chain of Responsibility**, Template Method
- **Concurrency & Thread-Safety:** `threading.Lock` / `RLock`, `Semaphore`, `Condition`, **Thread Pool** (`ThreadPoolExecutor`), Producer–Consumer (`queue.Queue`)

---

## 1. Class Relationships & SOLID in Plain English

- **Association (`uses`):** `Doctor` treats `Patient` (independent lifecycles).
- **Aggregation (`has-a`, weak ownership):** `Department` has `Employee`s (employees survive if department closes).
- **Composition (`owns`, strong lifecycle):** `RAGPipeline` owns `Chunker` & `Retriever` (cannot exist independently—**prefer Composition over deep Inheritance!**).

### SOLID Cheat Sheet

| Letter | Principle | Practical Python Rule |
| :---: | :--- | :--- |
| **S** | **Single Responsibility** | Separate HTTP controllers, business services, and DB repositories |
| **O** | **Open / Closed** | Add a new LLM provider or payment method by adding a subclass, not editing core `if/elif` branches |
| **L** | **Liskov Substitution** | Subclasses (`SharePointSource`) must honor the parent `DocumentSource` contract without surprising exceptions |
| **I** | **Interface Segregation** | Split huge interfaces (`StorageAndEmailAndAuth`) into small focused `Protocol`s |
| **D** | **Dependency Inversion** | High-level services depend on `Protocol` / `ABC` abstractions, injected at runtime |

---

## 2. High-Value GoF Design Patterns in Python

### Strategy + Factory Pattern (Open/Closed Connector Routing)

```python
from abc import ABC, abstractmethod


class ChunkingStrategy(ABC):
    @abstractmethod
    def chunk(self, text: str) -> list[str]:
        ...


class FixedSizeChunker(ChunkingStrategy):
    def __init__(self, size: int = 500) -> None:
        self.size = size

    def chunk(self, text: str) -> list[str]:
        return [text[i : i + self.size] for i in range(0, len(text), self.size)]


class MarkdownHeaderChunker(ChunkingStrategy):
    def chunk(self, text: str) -> list[str]:
        return [section.strip() for section in text.split("\n## ") if section.strip()]


class ChunkerFactory:
    _registry: dict[str, type[ChunkingStrategy]] = {
        "fixed": FixedSizeChunker,
        "markdown": MarkdownHeaderChunker,
    }

    @classmethod
    def create(cls, kind: str) -> ChunkingStrategy:
        if kind not in cls._registry:
            raise ValueError(f"Unknown chunker: {kind}")
        return cls._registry[kind]()
```

### Other Patterns You Use Frequently

- **Adapter:** Wraps an incompatible vendor SDK (`LegacySOAPClient`) behind your clean internal `CRMAdapter` interface.
- **Decorator:** Wraps a component with cross-cutting behavior (caching, retry, metrics) at runtime without modifying the wrapped class.
- **Observer:** Publishes events (`DocumentIndexed`) to decoupled subscribers (Slack notifier, audit logger, billing counter).
- **State:** Encapsulates state-specific transitions (`Pending -> Processing -> Completed | Failed`) in state classes instead of giant flag checks.
- **Chain of Responsibility:** Middleware pipeline (`AuthCheck -> RateLimiter -> PIIGuardrail -> LLMHandler`) where each handler validates or delegates to `next_handler`.

---

## 3. Thread-Safe Concurrency Patterns in Python

### Bounded Producer–Consumer + Thread Pool

In LLD interviews, multi-threaded correctness means protecting shared mutable state with **`threading.Lock`** (always via `with lock:` context manager so exceptions never leave a lock orphaned!) and coordinating workers via **`queue.Queue`** (already thread-safe with built-in condition locking):

```python
from concurrent.futures import ThreadPoolExecutor
import queue
import threading


class ThreadSafeCounter:
    def __init__(self) -> None:
        self._value = 0
        self._lock = threading.Lock()

    def increment(self) -> int:
        with self._lock:
            self._value += 1
            return self._value


def run_worker_pool(tasks: list[str]) -> list[str]:
    with ThreadPoolExecutor(max_workers=4) as pool:
        return list(pool.map(lambda item: f"processed:{item}", tasks))
```

::: warning Avoid `Lock` Re-Entry Deadlock
Calling a helper method that acquires `self._lock` while *already holding* `self._lock` hangs forever with standard `threading.Lock`! Either use **`threading.RLock()`** (reentrant lock for the same thread) or factor internal unsynchronized `_helper()` methods.
:::

---

## Practice Questions

### Q1. A notification service currently has `if channel == "email": ... elif channel == "slack": ... elif channel == "sms": ...` inside `OrderService.checkout()`. Which SOLID principle does this violate, and which pattern fixes it?
::: details Show Answer
It violates the **Open/Closed Principle** (and **Dependency Inversion**): adding Microsoft Teams forces modifying `OrderService` directly. Fix it with the **Strategy + Observer** (or Factory) pattern—inject a list of `NotificationChannel` abstractions so new channels plug in with zero edits to checkout logic.
:::

### Q2. When should you prefer Composition (`self.cache = Cache()`) over Inheritance (`class CachedService(Cache):`)?
::: details Show Answer
Almost always prefer **Composition** for `has-a` behavior! Inheritance tightly couples subclasses to parent implementation details and breaks when you need two capabilities simultaneously (e.g., caching + rate limiting). Composition lets you swap or mock collaborators cleanly at runtime.
:::

---

**Next:** [LLD Machine Coding Problems →](/system-design/lld-problems)
