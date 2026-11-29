# 2.6 Other Databases (Redis & MongoDB)

## Why an FDE Needs This

PostgreSQL handles 80% of production storage needs, but two complementary datastores show up in almost every real FDE architecture:
- **Redis:** Sub-millisecond in-memory key-value store for **caching LLM/API responses, session state, distributed rate limiting, and background queues**.
- **MongoDB:** Document database for **rapidly evolving hierarchical JSON payloads** where relational joins are minimal and horizontal sharding is needed.

---

## Core Topics Checklist

- **Redis Core:** In-memory execution, key design (`namespace:entity:id`), **TTLs (`SETEX`)**
- **Redis Data Structures:** `STRING`, `HASH`, `LIST` (`LPUSH`/`BRPOP`), `SET`, `SORTED SET` (`ZSET`)
- **Redis FDE Patterns:** Cache-Aside pattern & cache invalidation, sliding-window rate limiting, distributed locks, basic background queues
- **MongoDB Basics:** Documents & BSON (`_id`), flexible schemas, querying & aggregation (`$match`, `$group`), indexing
- **Architecture Decision:** PostgreSQL (`JSONB`) vs. Redis vs. MongoDB

---

## 1. Redis: In-Memory Speed & Core Patterns

Redis keeps data in RAM (optionally persisted via snapshots/AOF), delivering `< 1ms` reads/writes over TCP. Always set a **TTL (Time-To-Live)** on cache and session keys so memory never fills unboundedly.

| Structure | Key Commands | Classic FDE Use Case |
| :--- | :--- | :--- |
| **`STRING`** | `GET`, `SETEX`, `INCR` | Cached LLM/SQL responses, OAuth tokens, simple counters |
| **`HASH`** | `HSET`, `HGETALL` | Compact user/session objects without re-parsing big JSON strings |
| **`LIST`** | `LPUSH`, `BRPOP` | Simple FIFO background job queue (document ingestion tasks) |
| **`SET`** | `SADD`, `SISMEMBER` | Unique active tenant IDs, revoked JWT `jti` blocklist |
| **`ZSET`** | `ZADD`, `ZREMRANGEBYSCORE`, `ZCARD` | **Sliding-window rate limiting**, priority queues, leaderboards |

### Pattern A: Cache-Aside with TTL (Python `redis`)

```python
import json
import redis

r = redis.Redis(host="localhost", port=6379, decode_responses=True)


def get_tenant_config(tenant_id: str, fetch_from_pg) -> dict:
    cache_key = f"tenant:config:{tenant_id}"

    # 1. Check cache first
    cached = r.get(cache_key)
    if cached is not None:
        return json.loads(cached)

    # 2. Cache miss -> read Postgres, populate Redis with 5-min TTL
    config = fetch_from_pg(tenant_id)
    r.setex(cache_key, 300, json.dumps(config))
    return config
```

::: warning Two Classic Caching Mistakes
1. **Stale reads after updates:** Whenever `PATCH /tenants/{id}` updates Postgres, **delete (`r.delete(cache_key)`)** or overwrite the Redis key immediately—don't wait 5 minutes for the TTL to expire while users see old permissions.
2. **Treating Redis as durable primary truth without fallback:** An eviction (`maxmemory-policy allkeys-lru`) or restart can wipe cached keys; your app must recover gracefully from Postgres.
:::

### Pattern B: Sliding-Window Rate Limiter (`ZSET`)

Track request timestamps per API key inside a Redis Sorted Set using one atomic pipeline:

```python
import time


def is_rate_limited(api_key: str, limit: int = 60, window_s: int = 60) -> bool:
    key = f"ratelimit:{api_key}"
    now = time.time()
    cutoff = now - window_s

    pipe = r.pipeline()
    pipe.zremrangebyscore(key, 0, cutoff)          # drop timestamps older than window
    pipe.zadd(key, {f"{now}": now})               # record current request
    pipe.zcard(key)                               # count requests in active window
    pipe.expire(key, window_s)                    # auto-clean idle keys
    _, _, count, _ = pipe.execute()
    return count > limit
```

---

## 2. MongoDB Document Basics

MongoDB stores **BSON documents** (binary JSON) grouped into **collections** without enforcing a rigid table schema across every row. Every document has an indexed primary key `_id`.

```python
from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")
events = client["fde_telemetry"]["agent_runs"]

# Insert nested semi-structured run trace (no upfront ALTER TABLE)
events.insert_one({
    "tenant_id": "acme",
    "status": "completed",
    "latency_ms": 840,
    "steps": [
        {"tool": "sql_lookup", "ok": True},
        {"tool": "summarize", "ok": True},
    ],
})

# Aggregation pipeline: average latency per tenant for completed runs
summary = list(events.aggregate([
    {"$match": {"status": "completed"}},
    {"$group": {"_id": "$tenant_id", "avg_ms": {"$avg": "$latency_ms"}, "runs": {"$sum": 1}}},
]))
```

---

## 3. Choosing the Right Datastore

| Need | Best Choice | Why |
| :--- | :--- | :--- |
| Transactional integrity, `JOIN`s, RBAC, billing, `JSONB` + `pgvector` | **PostgreSQL** | ACID transactions, mature constraints, single DB covers structured + semi-structured + vectors |
| `<1ms` response cache, ephemeral chat sessions, rate limits, pub/sub | **Redis** | Pure RAM latency, native TTLs, atomic counters & `ZSET`s |
| High-write heterogeneous event logs / CMS trees without heavy `JOIN`s | **MongoDB** | Native nested documents, flexible per-record fields, horizontal sharding |

---

## Practice Questions

### Q1. An engineer wants to drop PostgreSQL and use Redis (no AOF persistence) as the only database for user accounts and billing invoices to make the API "ultra fast." What goes wrong?
::: details Show Answer
Redis is memory-bound and lacks relational foreign keys, multi-table constraints, and complex ad-hoc SQL joins. A node crash or eviction policy can permanently lose billing records. **Use PostgreSQL as the System of Record** and **Redis strictly for caching, rate limiting, sessions, and transient queues.**
:::

### Q2. A client updates their workspace prompt template via `PATCH /prompts/{id}`, but the chat API keeps using the old prompt for up to 10 minutes. What is missing?
::: details Show Answer
**Explicit cache invalidation.** The `PATCH` handler updated PostgreSQL without deleting or refreshing `prompt:{id}` in Redis, leaving stale cached data alive until its 10-minute TTL expired.
:::

---

**Next:** [2.7 Data Pipelines & Ingestion →](/roadmap/phase-02-backend-apis-databases/07-data-pipelines-and-ingestion)
