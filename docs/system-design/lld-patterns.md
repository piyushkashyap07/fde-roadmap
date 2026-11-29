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

## 1. Class Relationships, DRY/KISS/YAGNI & SOLID

### OOP Class Relationships

- **Association (`uses`):** `Doctor` treats `Patient` (independent lifecycles).
- **Aggregation (`has-a`, weak ownership):** `Department` has `Employee`s (employees survive if department closes).
- **Composition (`owns`, strong lifecycle):** `RAGPipeline` owns `Chunker` & `Retriever` (cannot exist independently—**prefer Composition over deep Inheritance!**).

### Core Engineering Heuristics (DRY, KISS, YAGNI)

- **DRY (Don't Repeat Yourself):** Centralize business rules (validation, retry logic, token calculation) in one authoritative helper—never duplicate non-trivial logic across endpoints.
- **KISS (Keep It Simple, Stupid):** Prefer plain functions and straightforward dataclasses over 5 layers of unnecessary factories when requirements are simple.
- **YAGNI (You Aren't Gonna Need It):** Don't build multi-region plugin engines for hypothetical future requirements before the first client actually needs them.

---

## 2. SOLID Principles with Python Examples

| Letter | Principle | Practical Python Rule |
| :---: | :--- | :--- |
| **S** | **Single Responsibility** | Each class/module has **one reason to change** (split parsing, business rules, and DB persistence) |
| **O** | **Open / Closed** | Open for extension, closed for modification—add new variants via subclasses/plugins, not editing existing `if/elif` chains |
| **L** | **Liskov Substitution** | Any subclass must be safely substitutable for its base class without breaking caller invariants or raising unexpected `NotImplementedError` |
| **I** | **Interface Segregation** | Keep interfaces (`Protocol`/`ABC`) small and focused so callers aren't forced to implement unused methods |
| **D** | **Dependency Inversion** | High-level business logic depends on abstractions (`Protocol`/`ABC`), not concrete vendor SDKs |

### S — Single Responsibility Principle (SRP)

```python
# VIOLATION: One class handles tax rules, DB persistence, AND Slack alerts
class InvoiceManager:
    def create(self, amount: float) -> None:
        total = amount * 1.18
        # save to Postgres...
        # send Slack webhook...


# CLEAN: Split each responsibility so DB or alert changes never touch tax math
class InvoiceCalculator:
    def total_with_tax(self, amount: float) -> float:
        return round(amount * 1.18, 2)


class InvoiceRepository:
    def save(self, total: float) -> None:
        ...


class InvoiceNotifier:
    def notify(self, total: float) -> None:
        ...
```

### O — Open / Closed Principle (OCP)

```python
from abc import ABC, abstractmethod


# VIOLATION: Editing apply_discount() every time Sales invents a tier
def apply_discount_bad(tier: str, price: float) -> float:
    if tier == "vip":
        return price * 0.8
    elif tier == "startup":
        return price * 0.9
    return price


# CLEAN: Add new tiers by adding a PricingRule subclass; core code stays untouched
class PricingRule(ABC):
    @abstractmethod
    def apply(self, price: float) -> float: ...


class VipPricing(PricingRule):
    def apply(self, price: float) -> float:
        return price * 0.8


def calculate_final_price(price: float, rule: PricingRule) -> float:
    return rule.apply(price)
```

### L — Liskov Substitution Principle (LSP)

```python
# VIOLATION: ReadOnlySharePoint breaks callers expecting DocumentStore.write() to work
class DocumentStore:
    def read(self, key: str) -> str: ...
    def write(self, key: str, content: str) -> None: ...


class ReadOnlySharePointBad(DocumentStore):
    def write(self, key: str, content: str) -> None:
        raise NotImplementedError("Cannot write!")  # Breaks LSP when substituted!


# CLEAN: Only inherit capabilities the subtype genuinely honors
class ReadableStore(ABC):
    @abstractmethod
    def read(self, key: str) -> str: ...


class WritableStore(ReadableStore):
    @abstractmethod
    def write(self, key: str, content: str) -> None: ...
```

### I — Interface Segregation Principle (ISP)

```python
from typing import Protocol


# VIOLATION: Forcing a local BM25 retriever to implement generate_chat() and transcribe_audio()
class MonolithicAIClient(Protocol):
    def embed(self, text: str) -> list[float]: ...
    def generate_chat(self, prompt: str) -> str: ...
    def transcribe_audio(self, audio: bytes) -> str: ...


# CLEAN: Small focused Protocols (clients implement only what they actually support)
class Embedder(Protocol):
    def embed(self, text: str) -> list[float]: ...


class ChatModel(Protocol):
    def generate_chat(self, prompt: str) -> str: ...
```

### D — Dependency Inversion Principle (DIP)

```python
# VIOLATION: AlertService constructs concrete SlackClient() internally (hard to test or swap)
class AlertServiceBad:
    def __init__(self) -> None:
        self.client = SlackWebhookClient()  # Tightly coupled!


# CLEAN: AlertService depends on an abstraction injected from outside
class Notifier(Protocol):
    def send(self, msg: str) -> None: ...


class AlertService:
    def __init__(self, notifier: Notifier) -> None:
        self._notifier = notifier  # Inject SlackNotifier in prod, FakeNotifier in pytest

    def trigger(self, incident: str) -> None:
        self._notifier.send(f"ALERT: {incident}")
```

---

## 3. High-Value GoF Design Patterns in Python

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

## 4. Thread-Safe Concurrency Patterns in Python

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
