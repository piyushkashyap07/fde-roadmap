# 11.2 Engineering Loops (Coding, SQL & Live Debugging)

## Why an FDE Needs This

Before you reach system design or customer role-plays, top companies filter candidates on **core software engineering execution**: Python data-structure problem solving, practical API/JSON integration coding, **SQL analytics**, and **live backend debugging** (diagnosing a broken FastAPI/Postgres microservice under time pressure).

---

## Core Topics Checklist

- **DSA Coding Rounds:** Mastering the top 8 high-yield patterns in our **[150-Problem DSA Bank](/dsa/)** (`Arrays & Hashing`, `Two Pointers`, `Sliding Window`, `Stack`, `Binary Search`, `Trees/Graphs BFS/DFS`, `Heaps`, `Intervals`)
- **Practical Python Integration Coding:** Paginating an API cleanly, handling `429` + exponential backoff, grouping/deduplicating messy JSON records, rate limiter / LRU TTL cache LLD
- **SQL Rounds:** Window functions (`ROW_NUMBER()` dedup, running totals), multi-table `LEFT JOIN` edge cases, CTEs, and diagnosing slow queries via `EXPLAIN ANALYZE`
- **Live Debugging Rounds:** Systematic triage across **HTTP status -> logs -> DB queries -> async event loop -> concurrency locks**

---

## 1. Systematic Triage for "Debug This Broken Service" Rounds

When handed an unfamiliar failing FastAPI + Postgres repo in a 45-minute live debugging interview, **resist guessing randomly**:

```mermaid
flowchart LR
    Repro["1. Reproduce with failing curl / pytest"] --> Logs["2. Read Exact Exception / Stacktrace"]
    Logs --> Layer{"Which Layer?"}
    Layer -- "422 / 400" --> Schema["Check Pydantic Schema / Route Signature"]
    Layer -- "Slow / Timeout" --> Concur["Check Blocking I/O in async def / Pool / SQL EXPLAIN"]
    Layer -- "Wrong Data / N+1" --> Query["Check SQL Joins, Transactions, Mutations & Cache"]
```

---

## 2. High-Signal Interview Habits That Win Strong Hire Signals

- **Narrate Assumptions Before Coding:** Confirm input sizes (`n <= 10^5`), null/empty cases, sortedness, and duplicate behavior in 60 seconds first.
- **State Exact Time & Space Complexity Unprompted:** Always close every DSA solution by tracing `O(...)` time and `O(...)` auxiliary space cleanly—see **[Phase 1.3](/roadmap/phase-01-foundations/03-data-structures-and-complexity)**.
- **Test Edge Cases Out Loud:** Empty list, single node, ties, negative numbers, cyclic graph, or HTTP `429` retry boundary!

---

## Practice Questions

### Q1. In a live practical coding interview, you are asked to sync 10,000 records from a paginated `/events` endpoint that randomly throws `429` and occasional duplicate IDs across page boundaries. What 4 clean building blocks do you include immediately?
::: details Show Answer
1. Reuse a single **`httpx.Client` / `AsyncClient`** with an explicit `timeout=10.0`.
2. Wrap GET calls in a bounded **retry loop with exponential backoff + jitter** (honoring `Retry-After` on `429`/`5xx`, never retrying `400`/`401`/`404`).
3. Keep a **`seen_ids: set[str]`** (or cursor key) for deduplication across shifting pages.
4. Validate incoming items safely via **Pydantic** so one malformed record quarantines cleanly without crashing the whole sync.
:::

### Q2. Which 6 DSA patterns cover ~80% of practical FDE coding interviews?
::: details Show Answer
1. **Arrays & Hashing (`dict`/`set`)**
2. **Sliding Window & Two Pointers**
3. **Stack & Queue (`deque`)**
4. **Binary Search**
5. **Trees & Graphs BFS/DFS (with `visited` set)**
6. **Heap / Priority Queue (`heapq`)** — Start practicing in **[DSA Question Bank →](/dsa/)**!
:::

---

**Next:** [11.3 Applied AI & System Design Loops →](/roadmap/phase-11-portfolio-and-interviews/03-ai-and-system-design-rounds)
