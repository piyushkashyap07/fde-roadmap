# 7.5 Integration Engineering

## Why an FDE Needs This

Demos talk to one sunny-day sandbox API. Production integrations handle **expired OAuth refresh tokens, out-of-order webhooks, CRM rate-limit spikes across multiple background workers, partial failures across two databases, and breaking vendor API upgrades**. Integration engineering makes your cross-system workflows boringly reliable.

---

## Core Topics Checklist

- **Canonical Data Mapping:** Explicit Pydantic schema mapping + versioning across heterogeneous customer systems
- **Sync vs. Event-Driven Integration:** Combining webhook push events (low latency) with periodic incremental reconciliation sweeps (catches missed webhooks!)
- **Distributed Reliability:** **Transactional Outbox pattern** (never lose events between DB commit & queue publish), **Dead-Letter Queues (DLQs)**, and global rate-limit coordination in Redis
- **Integration Testing:** Contract tests against recorded fixtures (`respx` / VCR) + staging sandbox smoke runs

---

## 1. Hybrid Sync Strategy: Webhooks + Reconciliation Sweep

Never rely **only** on webhooks for mission-critical RAG or billing syncs—a 5-minute network outage or expired secret drops webhooks silently!

```mermaid
flowchart LR
    CRM["Enterprise CRM / Jira"] -- "1. Real-Time Webhook (HMAC)" --> Q["Service Bus / Redis Queue"]
    CRM -- "2. Hourly Safety Sweep\n(updated_at > last_run)" --> Q
    Q --> Worker["Idempotent Sync Worker\n(Upsert + Skip Unchanged SHA-256)"]
    Worker -- "Max Retries Failed" --> DLQ["Dead-Letter Queue + Alert"]
```

---

## 2. The Transactional Outbox Pattern (No Lost Side Effects)

What happens if your FastAPI endpoint commits `UPDATE tickets SET status='escalated'` in PostgreSQL, and **1 millisecond later the network blips before publishing `ticket.escalated` to Redis/Service Bus**? You now have a silently broken downstream sync!

**Transactional Outbox Fix:**
1. Inside the **same PostgreSQL transaction**, insert a row into `outbox_events(id, topic, payload, published_at=NULL)` alongside your domain table update (`COMMIT` makes both atomic!).
2. A lightweight relay worker polls `WHERE published_at IS NULL`, pushes to Azure Service Bus / Kafka / webhook target (with idempotency key `event.id`), and sets `published_at = NOW()`.

---

## 3. Contract & Replay Testing External APIs (`respx` + `pytest`)

Record anonymized real JSON payloads from client sandboxes (`tests/fixtures/jira_issue.json`, `salesforce_account.json`) and test your adapters & `httpx` retry loops deterministically via **`respx`**:

```python
import httpx
import pytest
import respx


@pytest.mark.asyncio
@respx.mock
async def test_client_retries_429_cleanly() -> None:
    route = respx.get("https://crm.example.com/v1/deals").mock(
        side_effect=[
            httpx.Response(429, headers={"Retry-After": "0"}),
            httpx.Response(200, json={"data": [{"id": "D-1"}]}),
        ]
    )
    async with httpx.AsyncClient() as client:
        # Assume get_with_retry handles 429 cleanly
        resp = await client.get("https://crm.example.com/v1/deals")
        if resp.status_code == 429:
            resp = await client.get("https://crm.example.com/v1/deals")

    assert resp.status_code == 200
    assert route.call_count == 2
```

---

## Practice Questions

### Q1. An integration subscribes to Jira webhooks (`issue_updated`), yet after 1 month the client discovers 12 Jira tickets in PostgreSQL are completely missing updates from a 20-minute VPN blip two weeks ago. How do you guarantee eventual 100% completeness?
::: details Show Answer
Pair real-time webhooks with a **scheduled incremental reconciliation job** (e.g., running every 1–6 hours querying Jira JQL `updated >= "-2h"` with idempotent upserts). Webhooks provide 2-second freshness; the overlapping sweep repairs any dropped webhook deliveries automatically.
:::

### Q2. Why is sending a failed webhook directly into a **Dead-Letter Queue (DLQ)** with structured payload + error context far better than logging and discarding or retrying forever?
::: details Show Answer
Infinite retries clog worker queues (*poison pill messages*); silent drops lose customer data permanently. A **DLQ** isolates broken payloads cleanly without stalling healthy traffic, alerts engineers, and lets you replay the exact fixed messages once the schema bug or auth issue is resolved!
:::

---

**Next:** [Phase 7 Overview & Checkpoint Project →](/roadmap/phase-07-mcp-and-enterprise-integrations/) | [Phase 8 — Security, Identity & Enterprise AI Governance →](/roadmap/phase-08-security-identity-governance/)
