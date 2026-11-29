# LLD Machine Coding Problems (Python)

## How to Answer Any LLD Interview in 4 Steps

1. **Clarify Requirements (3–5 min):** Confirm core actors, operations, concurrency/thread-safety expectations, and out-of-scope features.
2. **Identify Entities & Relationships:** Sketch classes, enums, and `has-a` / `is-a` relationships (`ParkingLot -> Floors -> Spots`, `Ticket`, `PricingStrategy`).
3. **Select Patterns & Interfaces:** Apply Strategy/Factory/Observer/Locking cleanly where variation or concurrency exists.
4. **Write Modular, Thread-Safe Python:** Keep methods focused, handle invalid inputs explicitly, and demonstrate usage.

---

## Problem 1: Thread-Safe LRU Cache with TTL

**Interview Scope:** Fixed capacity `capacity`, `O(1)` `get(key)` and `put(key, value, ttl_seconds)`, automatic expiration, and safe concurrent reads/writes across threads.

```python
from collections import OrderedDict
import threading
import time
from typing import Any


class ThreadSafeTTLCache:
    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.capacity = capacity
        self._store: OrderedDict[str, tuple[Any, float | None]] = OrderedDict()
        self._lock = threading.Lock()

    def get(self, key: str) -> Any | None:
        with self._lock:
            if key not in self._store:
                return None
            value, expires_at = self._store[key]
            if expires_at is not None and time.monotonic() > expires_at:
                del self._store[key]
                return None
            self._store.move_to_end(key)  # Mark as most recently used
            return value

    def put(self, key: str, value: Any, ttl_s: float | None = None) -> None:
        expires_at = None if ttl_s is None else time.monotonic() + ttl_s
        with self._lock:
            if key in self._store:
                self._store.move_to_end(key)
            self._store[key] = (value, expires_at)
            while len(self._store) > self.capacity:
                self._store.popitem(last=False)  # Evict least recently used
```

---

## Problem 2: Extensible Rate Limiter (Strategy + Token Bucket)

**Interview Scope:** Enforce per-client API quotas cleanly while supporting multiple algorithms (`TokenBucket`, `FixedWindow`, `SlidingWindow`) via the **Strategy** pattern.

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
import threading
import time


class RateLimiterStrategy(ABC):
    @abstractmethod
    def allow_request(self, client_id: str) -> bool:
        ...


@dataclass
class _Bucket:
    tokens: float
    last_refill: float


class TokenBucketLimiter(RateLimiterStrategy):
    def __init__(self, capacity: int, refill_per_sec: float) -> None:
        self.capacity = float(capacity)
        self.refill_per_sec = refill_per_sec
        self._buckets: dict[str, _Bucket] = {}
        self._lock = threading.Lock()

    def allow_request(self, client_id: str) -> bool:
        now = time.monotonic()
        with self._lock:
            bucket = self._buckets.get(client_id)
            if bucket is None:
                bucket = _Bucket(tokens=self.capacity, last_refill=now)
                self._buckets[client_id] = bucket

            elapsed = max(0.0, now - bucket.last_refill)
            bucket.tokens = min(self.capacity, bucket.tokens + elapsed * self.refill_per_sec)
            bucket.last_refill = now

            if bucket.tokens >= 1.0:
                bucket.tokens -= 1.0
                return True
            return False
```

---

## Problem 3: In-Memory Pub/Sub Dispatcher (Observer + Thread Isolation)

**Interview Scope:** Publishers emit events to named topics (`"doc.indexed"`), and multiple decoupled subscribers receive notifications safely without letting one failing subscriber crash others.

```python
from collections import defaultdict
import threading
from typing import Callable


Subscriber = Callable[[str, dict], None]


class PubSubBroker:
    def __init__(self) -> None:
        self._topics: dict[str, list[Subscriber]] = defaultdict(list)
        self._lock = threading.Lock()

    def subscribe(self, topic: str, handler: Subscriber) -> None:
        with self._lock:
            if handler not in self._topics[topic]:
                self._topics[topic].append(handler)

    def publish(self, topic: str, payload: dict) -> list[Exception]:
        with self._lock:
            handlers = list(self._topics.get(topic, []))

        errors: list[Exception] = []
        for handler in handlers:
            try:
                handler(topic, payload)
            except Exception as exc:
                errors.append(exc)  # Isolate failure per subscriber
        return errors
```

---

## Problem 4: Classic OOD Checklist (Parking Lot, Splitwise, Elevator, Vending Machine)

When practicing classic problems from `awesome-low-level-design`, follow the same pattern mapping:

| Problem | Core Entities | Go-To Design Patterns | Key Concurrency Guard |
| :--- | :--- | :--- | :--- |
| **Parking Lot** | `ParkingLot`, `Floor`, `Spot`, `Vehicle`, `Ticket` | **Strategy** (hourly/flat pricing, nearest-spot allocation), **Factory** | Lock per floor/spot assignment so two cars don't claim one spot |
| **Splitwise** | `User`, `Expense`, `Split` (`Equal`/`Exact`/`Percent`), `Group` | **Strategy** (split validation) + balance simplification graph | Transactional lock on ledger update per group |
| **Vending / ATM** | `VendingMachine`, `Inventory`, `Coin`, `State` | **State** (`Idle -> HasMoney -> Dispensing`), **Chain of Responsibility** (note dispensing) | Lock around inventory decrement + change dispersion |
| **Logging Framework** | `Logger`, `LogLevel`, `Formatter`, `Appender` | **Singleton**, **Strategy** (format), **Observer / Async Queue** (file/console/HTTP sinks) | Thread-safe bounded `queue.Queue` background flush |

---

## Practice Questions

### Q1. In `ThreadSafeTTLCache.get()`, why use `time.monotonic()` instead of `time.time()`?
::: details Show Answer
`time.time()` reads wall-clock time, which can jump backward or forward if NTP adjusts the system clock—making cached items expire prematurely or live unexpectedly long. **`time.monotonic()`** strictly moves forward at a steady rate, making it the right clock for all TTLs, timeouts, and rate limiters.
:::

### Q2. In `PubSubBroker.publish()`, why copy `handlers = list(...)` inside `with self._lock:` and invoke each handler *outside* the lock?
::: details Show Answer
Invoking external callbacks while holding `self._lock` creates two hazards: (1) slow I/O in one subscriber blocks every publisher and subscriber, and (2) if a subscriber calls `.subscribe()` or `.unsubscribe()` inside its callback, holding a non-reentrant lock **deadlocks immediately**.
:::

---

**Next:** [HLD Building Blocks & Trade-Offs →](/system-design/hld-fundamentals)
