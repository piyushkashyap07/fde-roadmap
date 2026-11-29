# Phase 2 — Backend Engineering, APIs & Databases

**Goal:** Build reliable Python backend services (FastAPI + PostgreSQL + Redis + ETL pipelines) that integrate cleanly with external enterprise systems.

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **2.1** | **HTTP & Networking Basics** (client/server, methods, idempotency, status codes, headers, DNS, ports, HTTPS, REST) | **Live** | [Open 2.1 →](/roadmap/phase-02-backend-apis-databases/01-http-and-networking-basics) |
| **2.2** | **API Development with FastAPI** (routing, `Path`/`Query`, Pydantic v2 validators & computed fields, CRUD, ML serving, `Depends`, middleware, async, streaming, WebSockets) | **Live** | [Open 2.2 →](/roadmap/phase-02-backend-apis-databases/02-api-development-with-fastapi) |
| **2.3** | **API Integration** (`requests` & `httpx`, API keys, Bearer tokens, OAuth basics, pagination, rate limits, retries + exponential backoff, timeouts, webhooks) | **Live** | [Open 2.3 →](/roadmap/phase-02-backend-apis-databases/03-api-integration) |
| **2.4** | **Databases & SQL** (tables/keys/constraints, `SELECT/JOIN/CTE/CASE`, window functions, indexes, `EXPLAIN`, ACID transactions, normalization) | **Live** | [Open 2.4 →](/roadmap/phase-02-backend-apis-databases/04-databases-and-sql) |
| **2.5** | **PostgreSQL** (schema design, CRUD, `JSON`/`JSONB`, indexing, connection pooling, SQLAlchemy, Alembic migrations) | **Live** | [Open 2.5 →](/roadmap/phase-02-backend-apis-databases/05-postgresql) |
| **2.6** | **Other Databases** (MongoDB document basics; Redis caching, sessions, TTLs, basic queues) | **Live** | [Open 2.6 →](/roadmap/phase-02-backend-apis-databases/06-other-databases) |
| **2.7** | **Data Pipelines & Ingestion** (ETL, CSV/JSON/API ingestion, data cleaning & validation, batch vs. incremental ingestion, scheduling) | **Live** | [Open 2.7 →](/roadmap/phase-02-backend-apis-databases/07-data-pipelines-and-ingestion) |

---

## Phase 2 Checkpoint Project

> **Build a FastAPI backend connected to PostgreSQL** that integrates with an external API (with retries and timeouts), validates inputs via Pydantic, supports authentication, structured logging, and `pytest` API tests.
