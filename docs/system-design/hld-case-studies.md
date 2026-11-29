# HLD Case Studies: Classic & Enterprise AI Systems

## Why an FDE Needs This

System design rounds combine classic distributed backends (shorteners, chat, rate limiters, payments) with **modern GenAI production systems** (LLM gateways, multi-tenant RAG with document ACLs, and durable agent orchestrators). Every blueprint below highlights the **exact bottleneck and key architectural decision**.

---

## Part A: Classic HLD Case Studies

### 1. URL Shortener (Bitly / TinyURL)

- **Profile:** Extremely read-heavy (`100:1` read:write). Low `p99` redirect latency.
- **ID Generation:** Allocate ranges from a centralized counter / Snowflake / DB sequence and encode to **Base62** (`[a-zA-Z0-9]` -> 7 chars covers `62^7 ≈ 3.5 trillion` URLs)—avoid hashing long URLs + retry loops on collision where possible.
- **Hot Path:** `GET /{code}` checks **Redis Cache** -> misses fall back to Read Replicas -> returns **`302 Found`** (allows click analytics tracking) or `301 Moved Permanently` (browser-cached, lower server load).
- **Analytics:** Push click events async to Kafka/Queue -> batch-aggregate so tracking never slows down the HTTP redirect.

### 2. Real-Time Chat (Slack / WhatsApp)

```mermaid
flowchart LR
    U1["User A"] <-- "WSS" --> GW1["WebSocket Gateway 1"]
    GW1 -- "Publish" --> MQ["Kafka / Redis PubSub"]
    MQ -- "Route" --> GW2["WebSocket Gateway 2"]
    GW2 <-- "WSS" --> U2["User B"]
    GW1 -- "Persist Async" --> Store["Partitioned Message DB"]
```

- **State Tracking:** Gateway servers hold stateful WebSocket sockets in memory; a **Session Store (Redis)** maps `user_id -> gateway_server_id`.
- **Delivery:** Messages persist with monotonically increasing per-conversation sequence IDs (`(channel_id, msg_seq)`) so clients sort cleanly and fetch missed messages on reconnect.

### 3. Distributed Rate Limiter & Idempotent Payment / Webhook System

- **Distributed Rate Limiter:** Never keep counters in local FastAPI RAM across 10 replicas—centralize counters in **Redis** using atomic **Lua scripts** (Token Bucket or Sliding Window `ZSET`), failing open/closed intentionally if Redis degrades.
- **Idempotent Payments (`Stripe` Pattern):** Require `Idempotency-Key: <uuid>` on `POST /charges`. Store `(client_id, key)` uniquely in PostgreSQL inside the transaction; concurrent duplicate retries wait or receive the **cached exact first response**.

---

## Part B: Enterprise AI & FDE HLD Blueprints

### 4. Streaming LLM Gateway (ChatGPT-Scale Backend)

```mermaid
flowchart TD
    Client["Web / Slack / App"] --> GW["API Gateway\n(Auth + Token Quota)"]
    GW --> SemCache{"Semantic / Exact\nRedis Cache?"}
    SemCache -- Hit --> StreamOut["SSE Stream (< 30ms)"]
    SemCache -- Miss --> Router["LiteLLM / Model Router\n(Azure OpenAI + Fallback)"]
    Router --> Tokens["Token Stream + Guardrail Check"]
    Tokens --> Client
    Router -. "Async Trace" .-> Obs["Langfuse + Postgres History"]
```

- **Why Streaming (`SSE`):** LLMs take 3–12s to finish; streaming first token in `< 500ms` transforms UX and avoids gateway idle timeouts.
- **Token-Based Rate Limiting:** Standard RPM limits break on LLMs—enforce **TPM (Tokens Per Minute)** per tenant using prompt-token estimation + actual `usage.total_tokens` reconciliation in Redis.
- **Multi-Provider Failover:** Circuit breaker across regions/deployments (e.g., Azure OpenAI `eastus` -> `swedencentral` -> fallback model) on `429`/`503`.

---

### 5. Enterprise Multi-Tenant RAG Platform (With Strict ACLs)

**The #1 FDE Failure Mode:** Returning chunks from a confidential HR/Finance PDF to an intern because the vector database lacked permission filtering!

- **Ingestion Pipeline (Async):** SharePoint/Confluence Webhook -> Service Bus Queue -> Worker -> Extract text + ACL metadata (`allowed_group_ids`) -> Chunk -> Embed (skip if `SHA-256` hash unchanged) -> Upsert chunks to **Vector DB (`pgvector` / Qdrant)** + full-text **BM25 (`GIN`)**.
- **Query Path (Defense-in-Depth Security):**
  1. Resolve caller's identity + Entra ID group claims from verified JWT **server-side** (never trust a `user_groups` parameter from the client!).
  2. Run **Hybrid Search** (Dense vector + Sparse BM25) with **mandatory metadata pre-filtering (`allowed_groups && caller_groups`)** inside the DB query—*never post-filter after Top-K retrieval* (or a permitted document gets crowded out!).
  3. Re-rank Top-20 candidates -> Top-5 chunks -> Grounded generation with inline citations.

---

### 6. Durable AI Agent Platform (Long-Running Workflows)

- **Why Synchronous HTTP Fails:** Multi-step research or ERP automation agents run for 1–5 minutes across 10 tool calls; an HTTP timeout loses everything.
- **State Machine + Checkpointing:** Persist every step/tool call (`step_id`, state JSON, tool idempotency key) to **PostgreSQL**. If a worker crashes at Step 4 of 6, resume cleanly from Checkpoint 4 without re-running Step 2's side-effect (`create_jira_ticket`).
- **Human-in-the-Loop (HITL):** Pause execution cleanly on high-risk tools (`send_wire`, `delete_user`), emit an approval webhook/Slack card, and resume the workflow graph upon signed approval.

---

## Practice Questions

### Q1. In an Enterprise RAG system, why is **post-filtering** document permissions in Python *after* fetching `top_k = 5` vectors from Qdrant/`pgvector` a critical bug?
::: details Show Answer
If the top 5 vector matches all belong to restricted HR documents, post-filtering drops all 5 and returns **0 context chunks** to the LLM—even though the user *did* have access to relevant Engineering docs ranked `#6–#10`. Worse, leakage bugs occur if context is cached carelessly across tenants. **Always pre-filter ACLs inside the vector/hybrid database query itself.**
:::

### Q2. For a system emitting 50,000 LLM telemetry events per second, how should you prevent PostgreSQL from collapsing?
::: details Show Answer
Never write 50,000 synchronous single-row `INSERT`s per second directly from the hot `/chat` response path. Emit events asynchronously to a **Kafka / Azure Service Bus buffer**, batch-consume into partitioned PostgreSQL / columnar analytics (ClickHouse / BigQuery) in chunks of 1,000–5,000 rows, and drop PII before storage.
:::

---

**Back:** [CS Core & System Design Index →](/system-design/) | **Explore:** [FDE 11-Phase Roadmap →](/roadmap/)
