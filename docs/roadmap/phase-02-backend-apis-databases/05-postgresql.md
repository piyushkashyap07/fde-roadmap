# 2.5 PostgreSQL, SQLAlchemy & Alembic

## Why an FDE Needs This

PostgreSQL is the default relational database for modern AI backends—powering transactional app state, multi-tenant metadata (`JSONB`), full-text search, and vector embeddings (`pgvector` in Phase 4). Mastering PostgreSQL's `JSONB` indexing, connection pooling, **SQLAlchemy 2.0** integration with FastAPI (`Depends`), avoiding the **N+1 query trap**, and **Alembic** migrations turns fragile prototypes into production systems.

---

## Core Topics Checklist

- **PostgreSQL Types & Features:** `UUID` / `BIGINT` PKs, `TIMESTAMPTZ`, `ON CONFLICT DO UPDATE` (upserts), partial indexes
- **Semi-Structured Data:** `JSON` vs. **`JSONB`** + **GIN indexes** (`@>`, `->>`)
- **Connection Pooling:** SQLAlchemy `QueuePool`, `pool_pre_ping=True`, `max_connections` limits, PgBouncer / Azure Database for PostgreSQL
- **SQLAlchemy 2.0 + FastAPI:** `DeclarativeBase`, `Mapped`, `mapped_column`, `Depends(get_db)`, preventing SQL injection via parameterized queries
- **ORM Performance:** Avoiding the **N+1 query problem** with `selectinload()` / `joinedload()`
- **Schema Migrations:** **Alembic** (`init`, `revision --autogenerate`, `upgrade head`, `downgrade -1`)

---

## 1. PostgreSQL Power Features: `JSONB`, GIN Indexes & Upserts

### `JSON` vs. `JSONB`

- **`JSON`:** Stores exact raw text (slow to query, re-parses on every read).
- **`JSONB`:** Stores decomposed binary JSON—supports fast lookups and **GIN indexing**. Use `JSONB` for dynamic client metadata (custom CRM attributes, LLM trace tags) alongside structured relational columns (`tenant_id`, `status`, `created_at`).

```sql
CREATE TABLE ingested_docs (
    id          UUID PRIMARY KEY,
    tenant_id   TEXT NOT NULL,
    source_url  TEXT NOT NULL,
    metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, source_url)
);

-- GIN index accelerates JSONB containment queries (@>)
CREATE INDEX idx_docs_metadata_gin ON ingested_docs USING GIN (metadata);

-- Fast indexed lookup using @>
SELECT id, source_url
FROM ingested_docs
WHERE metadata @> '{"department": "legal", "confidential": true}'::jsonb;
```

### Idempotent Upsert (`INSERT ... ON CONFLICT DO UPDATE`)

```sql
INSERT INTO ingested_docs (id, tenant_id, source_url, metadata)
VALUES ($1, 'acme', 'https://wiki/policy', '{"version": 2}'::jsonb)
ON CONFLICT (tenant_id, source_url)
DO UPDATE SET
    metadata = EXCLUDED.metadata,
    updated_at = NOW();
```

---

## 2. Connection Pooling

Opening a fresh TCP + TLS + Postgres auth handshake takes ~20–50ms, and PostgreSQL spawns a dedicated OS process per connection (too many idle connections exhaust RAM).

- Keep a bounded application **connection pool** (`pool_size=5`, `max_overflow=10`, `pool_pre_ping=True` to drop dead TCP sockets transparently).
- When running **many** worker replicas or serverless Azure Container Apps, place **PgBouncer** (transaction pooling mode) in front of PostgreSQL so 200 app containers share 30 DB connections safely.

---

## 3. SQLAlchemy 2.0 ORM + FastAPI (`Depends`)

Never interpolate user strings into SQL (`f"WHERE email = '{email}'"`)—always use SQLAlchemy's bound parameters or ORM queries.

```python
# db.py
from sqlalchemy import ForeignKey, String, create_engine, select
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    Session,
    mapped_column,
    relationship,
    selectinload,
    sessionmaker,
)

DATABASE_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/fde_app"

engine = create_engine(
    DATABASE_URL,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class Tenant(Base):
    __tablename__ = "tenants"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    docs: Mapped[list["Doc"]] = relationship(back_populates="tenant")


class Doc(Base):
    __tablename__ = "docs"
    id: Mapped[int] = mapped_column(primary_key=True)
    tenant_id: Mapped[int] = mapped_column(ForeignKey("tenants.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(255))
    tenant: Mapped["Tenant"] = relationship(back_populates="docs")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### Fixing the N+1 Query Trap in FastAPI

Lazy-loading `tenant.docs` inside a loop over 100 tenants executes **101 separate SQL queries**. Eager-load in **2 queries total** with `selectinload`:

```python
from fastapi import Depends, FastAPI

app = FastAPI()


@app.get("/tenants")
def list_tenants_with_docs(db: Session = Depends(get_db)):
    stmt = select(Tenant).options(selectinload(Tenant.docs)).limit(50)
    tenants = db.scalars(stmt).all()
    return [
        {"slug": t.slug, "doc_count": len(t.docs)}
        for t in tenants
    ]
```

---

## 4. Schema Migrations with Alembic

Never call `Base.metadata.create_all()` in production—`create_all()` creates missing tables, **but silently skips adding/altering columns on existing tables**. Track every schema change in versioned **Alembic** migrations alongside Git:

```bash
# 1. One-time setup in repo root
alembic init alembic

# 2. Generate migration after editing SQLAlchemy models (always inspect the file!)
alembic revision --autogenerate -m "add status column to docs"

# 3. Apply pending migrations cleanly in CI/CD or container entrypoint
alembic upgrade head

# 4. Roll back one step if needed
alembic downgrade -1
```

::: warning Always Review `--autogenerate` Output
Alembic compares Python models to the live DB—it can misinterpret a renamed column as `DROP COLUMN` + `ADD COLUMN` (destroying data!). Always open generated files under `alembic/versions/` before running `upgrade head`.
:::

---

## Practice Questions

### Q1. Your Azure PostgreSQL server hits `FATAL: sorry, too many clients already` after scaling your FastAPI service from 2 replicas to 25 replicas during peak traffic. Why, and how do you solve it?
::: details Show Answer
Each of the 25 FastAPI instances opened its own SQLAlchemy pool (`pool_size=10 + max_overflow=10 = 20`), demanding up to `500` concurrent Postgres connections and exceeding `max_connections`.

**Fix:** Lower per-worker `pool_size` + deploy **PgBouncer** (built into Azure Database for PostgreSQL Flexible Server) in **transaction pooling mode** so hundreds of app clients multiplex onto a small set of real server connections.
:::

### Q2. A FastAPI endpoint returns 50 users and their assigned workspaces in 1,800ms. SQL logs show `SELECT * FROM users LIMIT 50` followed by 50 separate `SELECT * FROM workspaces WHERE user_id = ?` queries. What happened?
::: details Show Answer
Classic **N+1 ORM query problem**: accessing a lazy-loaded relationship inside a Python loop fires a separate round-trip query per parent row. Add `.options(selectinload(User.workspaces))` to the query so SQLAlchemy fetches all related workspaces in one batched `IN (...)` query.
:::

### Q3. Why choose `JSONB` with a GIN index instead of creating 30 nullable columns for tenant-specific metadata attributes?
::: details Show Answer
Sparse schemas with dozens of tenant-specific attributes clutter core tables and require migrations whenever a single enterprise customer adds a custom CRM field. `JSONB` stores arbitrary structured metadata cleanly without schema migrations, while a **GIN index** keeps containment queries (`metadata @> ...`) fast.
:::

---

**Next:** [2.6 Other Databases (Redis & MongoDB) →](/roadmap/phase-02-backend-apis-databases/06-other-databases)
