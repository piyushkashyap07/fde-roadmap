# DBMS Internals & Scaling (CS Core)

## Why an FDE Needs This

Modules **2.4–2.6** taught you how to write SQL, build FastAPI + SQLAlchemy endpoints, and index PostgreSQL tables. System design and DBMS interviews go one layer deeper: **how databases translate ER diagrams into normalized tables, enforce Atomicity & Durability via Write-Ahead Logs (WAL), isolate concurrent transactions without corrupting reads, structure B+Trees on disk, and scale via Replication, Sharding, and CAP trade-offs.**

---

## Core Topics Checklist

- **Architecture & Data Modeling:** 3-Schema DBMS Architecture, **ER & Extended ER Models** (cardinality, weak entities, ISA specialization), converting ER diagrams to Relational tables
- **Normalization Theory:** Functional dependencies, `1NF`, `2NF`, `3NF`, **`BCNF`** (and when to denormalize carefully)
- **Transaction & Recovery Internals:** ACID properties, how **WAL (Write-Ahead Logging)** achieves **Atomicity & Durability** (`Undo`/`Redo`), Dirty/Non-Repeatable/Phantom Reads, **Isolation Levels** & **MVCC**
- **Storage & Index Internals:** **B-Tree vs. B+Tree** on disk pages, Clustered vs. Non-Clustered (Secondary) indexes
- **Scaling & Distributed Databases:** **Replication** (Primary–Replica sync/async, replication lag), **Partitioning vs. Sharding**, Database Scaling Playbook, SQL vs. NoSQL, **CAP Theorem** & PACELC

---

## 1. ER Modeling -> Relational Tables & Normalization

### Mapping ER Diagrams to SQL Tables

- **Strong Entity -> Table** with Primary Key.
- **1:N Relationship (e.g., `Tenant` has many `Documents`) ->** Place the `tenant_id` **Foreign Key on the `N` side** (`documents`).
- **M:N Relationship (e.g., `Users` belong to many `Workspaces`) ->** Create a **junction table** (`workspace_memberships(user_id, workspace_id, role)` with composite PK).
- **Weak Entity** (cannot exist without owner, e.g., `InvoiceItem`) -> Composite PK `(invoice_id, item_seq)` with `ON DELETE CASCADE`.

### Normal Forms Quick Guide

| Form | Rule Enforced | Problem It Eliminates |
| :--- | :--- | :--- |
| **1NF** | Atomic values per cell, no repeating groups | Comma-separated tags inside one column |
| **2NF** | In 1NF + no **partial dependency** on part of a composite PK | Storing `course_name` in `(student_id, course_id)` table |
| **3NF** | In 2NF + no **transitive dependency** (`PK -> A -> B`) | Storing `dept_head_phone` inside `employees(emp_id, dept_id)` |
| **BCNF** | Stronger 3NF: for every dependency `X -> Y`, `X` must be a **superkey** | Overlapping candidate keys causing update anomalies |

---

## 2. How ACID Atomicity, Durability & Isolation Actually Work

### Atomicity & Durability: Write-Ahead Logging (WAL)

How does PostgreSQL survive a power cut mid-transaction?
1. **WAL Rule:** Before any dirty data page is written to the main table files on disk, the **log record** (containing old values for `Undo` and new values for `Redo`) is flushed sequentially (`fsync`) to the **Write-Ahead Log**.
2. **If crash happens before `COMMIT` (Atomicity):** Recovery replays **Undo** records to roll back uncommitted changes.
3. **If crash happens right after `COMMIT` (Durability):** Even if the updated data page wasn't flushed yet, recovery replays **Redo** records from WAL to restore the committed transaction!

### Concurrency Anomalies & Isolation Levels

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Read Uncommitted** | Possible | Possible | Possible | Rarely useful (Postgres treats as Read Committed) |
| **Read Committed** *(Postgres default)* | Prevented | Possible | Possible | Each statement sees latest committed snapshot |
| **Repeatable Read** *(MySQL InnoDB default)* | Prevented | Prevented | Prevented in Postgres MVCC | Same `SELECT` returns consistent snapshot within txn |
| **Serializable** | Prevented | Prevented | Prevented | Full serial equivalence (detects write skew via SSI, may require client retry) |

- **MVCC (Multi-Version Concurrency Control):** Instead of blocking readers while a writer modifies a row, PostgreSQL keeps versioned row tuples (`xmin`/`xmax` transaction IDs)—so **readers never block writers, and writers never block readers**!

---

## 3. B+Tree Index Internals (Clustered vs. Secondary)

Why do databases use **B+Trees** instead of binary trees or hash tables for general indexing?
- Disks/SSDs read **4 KB–16 KB pages** at a time. A high-fanout B+Tree keeps **only keys in internal nodes** and stores **all pointers/data in linked leaf nodes**, keeping tree height to `3–4` hops even for 100 million rows—while leaf links make range scans (`WHERE created_at BETWEEN ...`) blazing fast!
- **Clustered Index:** Table rows are physically ordered on disk by this key (e.g., MySQL InnoDB primary key -> at most 1 per table).
- **Non-Clustered (Secondary) Index:** Separate B+Tree storing `(indexed_col -> row_pointer/PK)` (PostgreSQL stores all indexes this way pointing to heap tuple `ctid`).

---

## 4. Scaling Databases: Replication, Sharding & CAP Theorem

```mermaid
flowchart TD
    App["App Services"] --> Write["Primary DB\n(All Writes)"]
    Write -- "Async / Sync WAL Replication" --> R1["Read Replica 1"]
    Write -- "Async WAL Replication" --> R2["Read Replica 2"]
    App -. "Read Queries" .-> R1
    App -. "Read Queries" .-> R2
```

### Step-by-Step Scaling Playbook (Do in Order!)

1. **Indexes + Query Tuning (`EXPLAIN ANALYZE`):** Fixes 90% of "Postgres is slow" problems for `$0` extra infra.
2. **Connection Pooling (PgBouncer) + Vertical Scaling:** Add RAM/CPU/NVMe IOPS before splitting machines.
3. **Read Replicas (Primary–Replica):** Route read-heavy analytics/RAG metadata queries to replicas. Watch out for **Replication Lag** (read-your-own-writes bug -> route immediate post-write reads to Primary!).
4. **Caching Layer (Redis Cache-Aside):** Offload hot repeated reads before they ever touch SQL.
5. **Partitioning vs. Sharding:**
   - **Partitioning (single DB instance):** Splits huge table (e.g., `logs_2026_11`, `logs_2026_12`) by range/hash for faster maintenance and partition pruning.
   - **Horizontal Sharding (multiple DB servers):** Splits rows across independent shards by **Shard Key** (`tenant_id % N` or consistent hashing) when write IOPS or storage exceeds one machine. Avoid cross-shard `JOIN`s!

### CAP Theorem (& PACELC)

Under a **Network Partition (`P`)** between database nodes, a distributed store must choose between:
- **CP (Consistency over Availability):** Reject writes/reads on the partitioned side rather than risk stale/split-brain data (e.g., PostgreSQL synchronous quorum, etcd, ZooKeeper).
- **AP (Availability over Consistency):** Keep serving requests on both sides and reconcile conflicts later via vector clocks / last-write-wins (e.g., Cassandra, DynamoDB eventual reads).
*(Notice **PACELC** adds: even when there is **Else (no partition)**, you still trade off **Latency vs. Consistency** on synchronous vs. asynchronous replication!)*

---

## Practice Questions

### Q1. A user creates a new workspace (`POST /workspaces`), immediately redirects to `/workspaces/{id}`, and gets a `404` on 5% of requests—even though the row is clearly in the database 1 second later. Why?
::: details Show Answer
The `POST` wrote to the **Primary DB**, while the immediate follow-up `GET` routed to an asynchronous **Read Replica** experiencing ~100ms **replication lag**. Fix: read directly from the Primary for the requesting user right after writes (*read-your-own-writes consistency*), return the created payload from `POST`, or pass a brief session flag/LSN pinning reads to Primary.
:::

### Q2. Why do both PostgreSQL and MySQL (InnoDB) favor B+Trees over Hash indexes for default table indexes?
::: details Show Answer
Hash indexes only answer exact equality (`=`) and cannot accelerate range queries (`>`, `BETWEEN`), prefix matches (`LIKE 'abc%'`), or `ORDER BY` sorting. **B+Trees** link leaf nodes in sorted order, handling both equality lookups (`O(log n)` in `3–4` disk-page hops) and sequential range scans cleanly.
:::

### Q3. Why is picking a poor shard key like `status` (only 3 values: `pending`, `done`, `failed`) disastrous when horizontally sharding a 10 TB table?
::: details Show Answer
Low-cardinality or skewed shard keys create **hot shards**—if 95% of historical rows are `done`, one database node gets 95% of storage and traffic while the others sit idle. Choose high-cardinality, evenly distributed shard keys aligned with access patterns (such as `tenant_id` or `user_id`).
:::

---

**Next:** [Computer Networking →](/system-design/computer-networking)
