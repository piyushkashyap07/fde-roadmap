# Phase 2 — Backend Engineering, APIs & Databases

::: info Status: Coming Soon
Full deep-dive lessons and practice exercises for Phase 2 are currently in progress. The complete syllabus checklist below shows everything this phase covers.
:::

**Goal:** Build reliable Python backend services (FastAPI + PostgreSQL + Redis + ETL pipelines) that integrate cleanly with external enterprise systems.

## Planned Modules

- **2.1 HTTP & Networking Basics:** Client/server, HTTP methods (`GET/POST/PUT/PATCH/DELETE`), status codes, headers, JSON, cookies, HTTPS, DNS, ports, REST architecture.
- **2.2 API Development with FastAPI:** Routing, path/query/body params, Pydantic models, error handling, middleware, dependency injection, Swagger, async endpoints, streaming responses, basic WebSockets.
- **2.3 API Integration:** `requests` & `httpx`, API keys, Bearer tokens, OAuth basics, pagination, rate limits, retries + exponential backoff, timeouts, webhooks.
- **2.4 Databases & SQL:** Tables/keys/constraints, `SELECT/JOIN/CTE/CASE`, window functions, indexes, query optimization (`EXPLAIN`), transactions & ACID, normalization.
- **2.5 PostgreSQL:** Schema design, CRUD, `JSON`/`JSONB`, indexing, connection pooling, SQLAlchemy, Alembic migrations.
- **2.6 Other Databases:** MongoDB document basics; Redis (caching, sessions, temporary storage, basic queues).
- **2.7 Data Pipelines & Ingestion:** ETL, CSV/JSON/API ingestion, data cleaning & validation, batch vs. incremental ingestion, scheduling.

## Phase 2 Checkpoint Project

> **Build a FastAPI backend connected to PostgreSQL** that integrates with an external API (with retries and timeouts), validates inputs via Pydantic, supports authentication, structured logging, and `pytest` API tests.
