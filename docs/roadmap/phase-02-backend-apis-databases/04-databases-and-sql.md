# 2.4 Databases & SQL

## Why an FDE Needs This

Nearly every enterprise AI system sits on top of a relational database: storing multi-tenant documents, tracking agent runs, enforcing RBAC permissions, or generating analytics dashboards. Knowing how to write clean `JOIN`s, CTEs, window functions, B-tree indexes, `EXPLAIN ANALYZE` plans, and safe `ACID` transactions stops slow queries and corrupted data before they reach production.

---

## Core Topics Checklist

- **Relational Modeling:** Tables, primary keys, foreign keys, constraints (`NOT NULL`, `UNIQUE`, `CHECK`), 1NF/2NF/3NF normalization vs. pragmatic denormalization
- **Core Querying:** `SELECT`, `WHERE`, `GROUP BY`, `HAVING`, `INNER` vs. `LEFT` `JOIN`, `CASE WHEN`
- **Analytical SQL:** Common Table Expressions (`WITH ...`), **Window Functions** (`ROW_NUMBER()`, `RANK()`, `SUM() OVER`)
- **Performance:** B-tree & composite indexes (leftmost-prefix rule), reading `EXPLAIN ANALYZE` (`Seq Scan` vs. `Index Scan`)
- **Reliability:** **Transactions & ACID** (`BEGIN` / `COMMIT` / `ROLLBACK`), preventing race conditions (`SELECT ... FOR UPDATE`)

---

## 1. Constraints, Keys & Normalization

Enforce invariants **in the database**—not only in Python—because multiple scripts, migrations, and services will eventually write to the same tables:

```sql
CREATE TABLE tenants (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug        TEXT NOT NULL UNIQUE,
    plan        TEXT NOT NULL CHECK (plan IN ('starter', 'enterprise'))
);

CREATE TABLE documents (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    external_id TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'pending',
    token_count INT  NOT NULL CHECK (token_count >= 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, external_id)  -- Prevents duplicate ingestion per tenant
);
```

- **1NF:** Atomic column values (no comma-separated lists like `"tag1,tag2"` in one text column).
- **2NF / 3NF:** Non-key attributes depend strictly on the key (store `tenant_name` once in `tenants`, not repeated on every `documents` row).

---

## 2. `JOIN`s, `CASE WHEN` & CTEs (`WITH`)

Use **CTEs** (`WITH ...`) instead of deeply nested subqueries so multi-step transformations read top-to-bottom like Python code:

```sql
WITH tenant_stats AS (
    SELECT
        t.slug,
        COUNT(d.id) AS total_docs,
        COALESCE(SUM(CASE WHEN d.status = 'failed' THEN 1 ELSE 0 END), 0) AS failed_docs
    FROM tenants t
    LEFT JOIN documents d ON d.tenant_id = t.id
    GROUP BY t.slug
)
SELECT
    slug,
    total_docs,
    failed_docs,
    ROUND(100.0 * failed_docs / NULLIF(total_docs, 0), 2) AS failure_rate_pct
FROM tenant_stats
ORDER BY failure_rate_pct DESC NULLS LAST;
```

::: warning `WHERE` vs. `HAVING` (and `LEFT JOIN` Trap)
- `WHERE` filters individual rows **before** `GROUP BY`; `HAVING` filters grouped aggregates **after** `GROUP BY`.
- Putting a condition on the right table (`WHERE d.status = 'indexed'`) after a `LEFT JOIN` silently turns it into an `INNER JOIN` because unmatched `NULL` rows get dropped! Put right-table filters inside the `ON` clause instead.
:::

---

## 3. Window Functions (`OVER (PARTITION BY ... ORDER BY ...)`)

Unlike `GROUP BY` (which collapses rows into one summary row per group), **window functions compute metrics across related rows while preserving every original row**—essential for deduplication ("latest record per user") and running totals:

```sql
-- Pick the latest document version per (tenant_id, external_id)
WITH ranked AS (
    SELECT
        id,
        tenant_id,
        external_id,
        created_at,
        ROW_NUMBER() OVER (
            PARTITION BY tenant_id, external_id
            ORDER BY created_at DESC
        ) AS rn
    FROM documents
)
SELECT id, tenant_id, external_id, created_at
FROM ranked
WHERE rn = 1;
```

- `ROW_NUMBER()`: strictly unique `1, 2, 3, 4` even on ties (best for deduplication).
- `RANK()` vs. `DENSE_RANK()`: `1, 2, 2, 4` vs. `1, 2, 2, 3` on ties.

---

## 4. Indexing & Query Optimization (`EXPLAIN ANALYZE`)

An **index** is a sorted lookup structure (typically a **B-tree**) stored alongside the table. It speeds up `WHERE`, `JOIN`, and `ORDER BY`, at the cost of extra disk space and slightly slower `INSERT`/`UPDATE`/`DELETE`.

### Composite Index Leftmost-Prefix Rule

```sql
CREATE INDEX idx_docs_tenant_status_created
    ON documents (tenant_id, status, created_at DESC);
```

- **Uses index well:** `WHERE tenant_id = 7 AND status = 'pending'`
- **Uses index partially:** `WHERE tenant_id = 7`
- **Cannot use this composite index efficiently:** `WHERE status = 'pending'` alone (misses the leading `tenant_id` column!)

### Inspecting Plans with `EXPLAIN ANALYZE`

```sql
EXPLAIN ANALYZE
SELECT id, external_id
FROM documents
WHERE tenant_id = 7 AND status = 'pending'
ORDER BY created_at DESC
LIMIT 20;
```

Look for:
- **`Seq Scan` on a multi-million-row table** where only 0.1% of rows match -> missing or unusable index (e.g., wrapping an indexed column in a function like `WHERE LOWER(email) = ...` skips standard indexes unless you build an expression index).
- **`Index Scan` / `Index Only Scan`** with low actual execution time (`ms`) -> healthy query plan.

---

## 5. Transactions & ACID

A **transaction** groups multiple statements so they succeed or fail as one atomic unit:

- **Atomicity:** All statements commit together, or `ROLLBACK` leaves zero partial writes.
- **Consistency:** Constraints (`CHECK`, `FOREIGN KEY`, `UNIQUE`) hold before and after.
- **Isolation:** Concurrent transactions don't corrupt each other's intermediate state.
- **Durability:** Once committed, data survives power loss via write-ahead logs (WAL).

```sql
BEGIN;

UPDATE token_wallets
SET balance = balance - 100
WHERE tenant_id = 7 AND balance >= 100;

INSERT INTO usage_ledger (tenant_id, delta, reason)
VALUES (7, -100, 'rag_query');

COMMIT;
-- Or ROLLBACK; if an error occurred in between
```

---

## Practice Questions

### Q1. An API endpoint runs `SELECT * FROM users WHERE LOWER(email) = 'alice@acme.com'`, and despite having `CREATE INDEX idx_users_email ON users(email)`, `EXPLAIN ANALYZE` shows a slow `Seq Scan`. Why?
::: details Show Answer
Wrapping the indexed column in `LOWER(email)` prevents Postgres from using a plain index on `email`. Either normalize emails to lowercase on write (plus a `CHECK (email = LOWER(email))`) **or** create a functional index: `CREATE INDEX idx_users_lower_email ON users (LOWER(email));`.
:::

### Q2. What is the difference between `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` when two rows tie for 2nd place?
::: details Show Answer
- `ROW_NUMBER()`: assigns arbitrary distinct integers (`1, 2, 3, 4`).
- `RANK()`: gives both tied rows `2` and skips `3` (`1, 2, 2, 4`).
- `DENSE_RANK()`: gives both tied rows `2` and continues at `3` (`1, 2, 2, 3`).
:::

### Q3. Why should a query deleting old records in a 50-million-row log table run in batched transactions (e.g. 10,000 rows per batch) instead of one giant `DELETE`?
::: details Show Answer
A single giant `DELETE` holds row locks for minutes (blocking live writes), bloats WAL/undo logs, and risks triggering timeouts or rollbacks. Deleting in small indexed batches releases locks quickly and keeps latency predictable.
:::

---

**Next:** [2.5 PostgreSQL, SQLAlchemy & Alembic →](/roadmap/phase-02-backend-apis-databases/05-postgresql)
