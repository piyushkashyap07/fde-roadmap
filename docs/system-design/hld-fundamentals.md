# HLD Building Blocks & Trade-Offs

## Why an FDE Needs This

High-Level Design (HLD) is about assembling reliable, cost-aware distributed systems out of proven infrastructure blocks—and explaining **why you chose each trade-off**. Whether interviewing for a Big Tech FDE loop or scoping an enterprise architecture on a client discovery call, these building blocks show up in every single design.

---

## Core Topics Checklist

- **Interview Framework:** 4-Step HLD Process + **Back-of-the-Envelope Estimation** (QPS, storage, memory, latency powers of 10)
- **Caching Topologies:** Cache-Aside, Read-Through, Write-Through, Write-Behind, **Cache Stampede / Thundering Herd** mitigation
- **Data Partitioning & Probabilistic Structures:** **Consistent Hashing** (virtual nodes), **Bloom Filters**
- **Async & Messaging:** Message Queues vs. Event Streaming (**Kafka** partitions & consumer groups), **Idempotency Keys**, **Dead-Letter Queues (DLQs)**, **Saga Pattern**
- **Resilience:** Timeouts, Exponential Backoff + Jitter, **Circuit Breakers**, Bulkheads, Rate Limiting Algorithms

---

## 1. The 4-Step HLD Interview Playbook

1. **Scope Requirements (5 min):** Clarify **Functional** (3–4 core flows) & **Non-Functional** targets (DAU/QPS, latency SLA `p99 < 200ms`, strong vs. eventual consistency, read:write ratio, retention).
2. **Back-of-the-Envelope Estimates (3 min):** Convert users -> QPS (`100k` req/day ≈ `1` QPS avg; `86,400 sec ≈ 10^5 sec`), Peak QPS (`2–5x` avg), Storage per year, RAM for 20% hot cache.
3. **High-Level Architecture Diagram (15 min):** Client -> CDN/LB/Gateway -> Core Services -> Primary DB + Cache + Queue/Workers.
4. **Deep Dives & Bottlenecks (15 min):** Address single points of failure, hot keys/shards, schema design, failure handling, and trade-offs.

---

## 2. Caching Strategies & Stampede Protection

| Strategy | Write Path | Read Miss Path | Best For / Trade-Off |
| :--- | :--- | :--- | :--- |
| **Cache-Aside** *(most common)* | App writes DB + deletes cache | App reads DB -> writes cache | Resilient if cache restarts; brief window of stale data on race |
| **Read-Through** | App writes DB | Cache provider itself loads DB | Keeps app code cleaner |
| **Write-Through** | App -> Cache -> DB synchronously | Cache always warm | Strong cache consistency, higher write latency |
| **Write-Behind (Write-Back)** | App -> Cache (flushes async to DB) | Cache hit | Ultra-fast writes (counters/telemetry), risks data loss before flush |

### Fixing Thundering Herd / Cache Stampede

When a viral key expires in Redis at `t = 0`, 5,000 concurrent requests miss Redis and hammer PostgreSQL simultaneously:
- **Mutex / Singleflight Lock:** Only 1 worker acquires a short Redis lock to query DB while peers wait briefly for the populated cache.
- **Probabilistic Early Refresh / Jittered TTLs:** Add random jitter (`300s + random(0..60s)`) so bulk keys don't expire at the exact same second.

---

## 3. Consistent Hashing & Bloom Filters

### Consistent Hashing

With naive `server = hash(key) % N`, adding 1 node (`N -> N+1`) remaps **almost every key**, causing a massive cache miss storm.
- **Consistent Hashing** places servers and keys onto a `[0, 2^32 - 1]` ring: a key routes clockwise to the next node. Adding/removing a node only moves **`~K / N` keys**.
- **Virtual Nodes (vnodes):** Assign each physical server 100–200 points on the ring so load balances evenly even with few servers.

### Bloom Filters

A compact bit-array probabilistic set (`O(k)` hash functions) answering **"is item X in this huge dataset?"**:
- **"No"** -> **100% definitely NOT present** (skip the expensive disk/DB read!).
- **"Yes"** -> **Probably present** (small tunable false-positive rate, so check disk/DB only then).
- Used inside Cassandra/RocksDB SSTables, web crawlers ("visited URL?"), and credential breach checks.

---

## 4. Queues, Kafka, Idempotency & Circuit Breakers

- **Point-to-Point Queue (`Redis`/`SQS`/`Azure Service Bus`):** Competing workers each process one job and ACK (ideal for async PDF ingestion, webhook processing, email dispatch).
- **Distributed Log (`Kafka`):** Append-only partitioned log with consumer offsets—multiple independent services (**Analytics**, **Billing**, **Search Indexer**) can read the same event stream at their own pace. Events with the same **partition key** (`tenant_id`) stay strictly ordered within a partition!
- **Circuit Breaker (`Closed -> Open -> Half-Open`):** If downstream ERP/LLM calls fail >50% over 10 seconds, trip the circuit **Open** to fail fast locally (`503`) for 30s—preventing thread/connection pool exhaustion across your entire app—then probe cautiously in **Half-Open**.

---

## Practice Questions

### Q1. Roughly how much memory/day and average QPS do 10 million daily requests (~1 KB payload each) represent?
::: details Show Answer
- **Average QPS:** `10,000,000 / 86,400 ≈ 115 QPS` (expect ~`350–500` peak QPS).
- **Daily Raw Data:** `10^7 × 1 KB = 10 GB/day` (`~3.65 TB/year` before replication/indexes).
Doing this quick `10^5` seconds/day math immediately tells you whether one PostgreSQL node handles the load or whether partitioning/object storage is required!
:::

### Q2. In Kafka, a topic has 4 partitions and a consumer group has 6 running Python worker instances. How many workers actually receive messages, and why?
::: details Show Answer
Only **4 workers** actively consume (1 partition per consumer in a group); **2 workers sit completely idle** as hot standbys! Kafka parallelism is bounded by **partition count**, because a single partition can only be assigned to one consumer within a given consumer group.
:::

---

**Next:** [HLD Case Studies & Enterprise AI Systems →](/system-design/hld-case-studies)
