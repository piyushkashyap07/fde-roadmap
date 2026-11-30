# 9.6 Observability & Load Testing

## Why an FDE Needs This

When a client reports *"The AI assistant felt super slow around 2 PM yesterday"*, grepping plain text logs across 6 containers fails immediately. **Observability** (Logs, Metrics, Distributed Traces linked by `trace_id`) shows **exact end-to-end latency breakdown** across FastAPI -> Redis -> Postgres -> Azure OpenAI, while **Load Testing (`Locust` / `k6`)** exposes bottlenecks *before* launch day.

---

## Core Topics Checklist

- **Three Pillars + Correlation:**
  - **Structured Logs** (JSON logs carrying `trace_id`, `tenant_id`, `status`)
  - **Metrics** (RED: **Rate**, **Errors**, **Duration** histograms `p50`/`p95`/`p99`)
  - **Distributed Traces (`OpenTelemetry`)** showing time spent per span (`auth_jwt` -> `pgvector_query` -> `rerank` -> `llm_ttft`)
- **Alerting on Real Symptoms:** Alert on **`5xx` error rate > 1%**, **`p95` latency SLA breach**, **DB connection pool saturation**, and **429 rate-limit spikes**
- **Load Testing (`Locust` / `k6`):** Simulating realistic concurrent user behavior (including auth & RAG mix) to measure throughput & saturation points

---

## 1. Distributed Tracing Span Breakdown (`OpenTelemetry`)

```mermaid
flowchart LR
    T["Total Request: 1,420ms (trace_id=9f3a)"] --> Auth["JWT Auth: 4ms"]
    Auth --> Search["Hybrid pgvector Search: 38ms"]
    Search --> Rerank["Cohere / BGE Rerank: 145ms"]
    Rerank --> LLM["Azure OpenAI Stream: 1,220ms\n(TTFT 310ms + Decode 910ms)"]
```

Why **`p95` / `p99`** beats **average latency**: if 95 users wait `0.8s` and 5 users hit a synchronous lock or Postgres timeout waiting `18s`, your *average* looks like `1.6s`—completely hiding severe tail failures!

---

## 2. Minimal `Locust` Load Test (`locustfile.py`)

Always load-test realistic concurrent flows against staging *before* client rollout (mocking external LLM spend or capping concurrency appropriately):

```python
from locust import HttpUser, between, task


class RAGAssistantUser(HttpUser):
    wait_time = between(1, 3)

    @task(3)
    def check_health(self):
        self.client.get("/health")

    @task(1)
    def search_knowledge(self):
        self.client.post(
            "/rag/search",
            json={"query": "expense reimbursement limit", "top_k": 5},
            headers={"Authorization": "Bearer test-token"},
        )
```

---

## Practice Questions

### Q1. During a `Locust` load test ramping to 100 concurrent FastAPI users, CPU sits at only 25%, yet `p95` latency jumps from 120ms to 9,500ms! Name the two most likely Python backend causes.
::: details Show Answer
1. **Blocking I/O inside `async def`:** A synchronous `requests.post(...)` or `psycopg2` query is blocking the single asyncio event loop thread while CPU sits idle waiting on sockets!
2. **Database Connection Pool Exhaustion:** SQLAlchemy `pool_size=5` ran out of connections, queuing 90 requests waiting for a free socket.
:::

### Q2. Why propagate `X-Request-ID` / W3C `traceparent` headers from your FastAPI gateway all the way to downstream MCP servers and PostgreSQL queries?
::: details Show Answer
When a single user query triggers FastAPI -> MCP Server -> Jira -> Postgres, a shared **`trace_id`** links every span and error log across all services into one timeline—making root-cause triage seconds fast instead of correlating timestamps manually.
:::

---

**Next:** [9.7 LLMOps & AI Observability (Langfuse) →](/roadmap/phase-09-cloud-devops-llmops/07-llmops-and-langfuse)
