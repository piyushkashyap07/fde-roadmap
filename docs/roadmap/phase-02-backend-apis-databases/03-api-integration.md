# 2.3 API Integration

## Why an FDE Needs This

Forward Deployed Engineers spend half their week integrating external enterprise APIs—Salesforce, Jira, Slack, Workday, SharePoint, SAP, and LLM providers—that **throttle requests, drop connections, change pagination mid-sync, and fire duplicate webhooks**. Production-grade client code handles auth, timeouts, retries with exponential backoff, pagination, and webhook verification cleanly.

---

## Core Topics Checklist

- **HTTP Clients:** `requests` (sync scripts) vs. `httpx` (`Client` & `AsyncClient` with shared connection pools)
- **Auth Flows:** API keys, Bearer tokens, **OAuth 2.0 Client Credentials** flow + token refresh
- **Timeouts & Reliability:** Always setting explicit connect/read timeouts; **retries + exponential backoff + jitter** on `429` / `5xx` (never blind retries on `POST` without idempotency)
- **Pagination:** Offset/page vs. **cursor-based** pagination (`next_cursor`)
- **Rate Limits:** Respecting `429 Too Many Requests` + `Retry-After` headers + client-side concurrency limits (`asyncio.Semaphore`)
- **Webhooks:** Asynchronous ingestion (`202 Accepted`), **HMAC-SHA256 signature verification**, and idempotent deduplication

---

## 1. `requests` vs. `httpx` (Always Reuse Clients & Set Timeouts)

Creating a brand-new connection on every API call wastes TLS handshakes; omitting `timeout=` lets a hung upstream service freeze your worker forever.

```python
import httpx

# Reuse a single AsyncClient across requests (connection pooling + strict timeout)
timeout = httpx.Timeout(connect=5.0, read=15.0, write=10.0, pool=5.0)

async def fetch_ticket(client: httpx.AsyncClient, ticket_id: str, token: str) -> dict:
    resp = await client.get(
        f"https://api.helpdesk.example/v1/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {token}"},
        timeout=timeout,
    )
    resp.raise_for_status()
    return resp.json()
```

---

## 2. Authentication Patterns & OAuth 2.0 Client Credentials

| Mechanism | How It Works | Typical Enterprise Use |
| :--- | :--- | :--- |
| **API Key** | Static secret in header (`X-API-Key: ...`) | Internal microservices, vector DBs, telemetry tools |
| **Bearer Token** | Short-lived opaque token or JWT (`Authorization: Bearer <jwt>`) | User/service API calls after login or token exchange |
| **OAuth 2.0 Client Credentials** | Exchange `client_id` + `client_secret` at `/oauth/token` for a short-lived `access_token` | Server-to-server integrations (Microsoft Entra ID / Graph API, Salesforce) |

```python
import time
import httpx


class OAuthTokenCache:
    """Fetches and caches an OAuth access token until shortly before expiry."""

    def __init__(self, token_url: str, client_id: str, client_secret: str) -> None:
        self.token_url = token_url
        self.client_id = client_id
        self.client_secret = client_secret
        self._token: str | None = None
        self._expires_at: float = 0.0

    async def get_token(self, client: httpx.AsyncClient) -> str:
        # Refresh 60 seconds early to avoid race conditions mid-flight
        if self._token and time.monotonic() < self._expires_at - 60:
            return self._token

        resp = await client.post(
            self.token_url,
            data={
                "grant_type": "client_credentials",
                "client_id": self.client_id,
                "client_secret": self.client_secret,
            },
            timeout=10.0,
        )
        resp.raise_for_status()
        body = resp.json()
        self._token = body["access_token"]
        self._expires_at = time.monotonic() + int(body.get("expires_in", 3600))
        return self._token
```

---

## 3. Rate Limits, Exponential Backoff & Jitter

When an external API returns `429` or `502`/`503`/`504`:
1. **Do NOT retry `400`, `401`, `403`, `404`, or `422`**—fix the request or credentials instead.
2. **Respect `Retry-After`** if present on `429`.
3. Add **exponential backoff + random jitter** so 100 failed workers don't slam the server at the exact same millisecond (*thundering herd*).

```python
import asyncio
import random
import httpx

RETRYABLE_STATUS = {429, 500, 502, 503, 504}


async def get_with_retry(
    client: httpx.AsyncClient,
    url: str,
    headers: dict[str, str],
    max_attempts: int = 4,
) -> httpx.Response:
    for attempt in range(max_attempts):
        try:
            resp = await client.get(url, headers=headers, timeout=15.0)
            if resp.status_code not in RETRYABLE_STATUS or attempt == max_attempts - 1:
                resp.raise_for_status()
                return resp

            retry_after = resp.headers.get("Retry-After")
            delay = float(retry_after) if retry_after else (2 ** attempt) + random.uniform(0, 0.5)
        except (httpx.TimeoutException, httpx.ConnectError):
            if attempt == max_attempts - 1:
                raise
            delay = (2 ** attempt) + random.uniform(0, 0.5)

        await asyncio.sleep(delay)

    raise RuntimeError("Unreachable")
```

::: tip Throttle Concurrent Calls with `asyncio.Semaphore`
If an LLM or CRM endpoint allows max 10 requests/second, wrap calls in `async with asyncio.Semaphore(5):` instead of firing 500 `asyncio.gather()` coroutines at once and triggering instant `429` bans.
:::

---

## 4. Pagination: Cursor vs. Offset

- **Offset (`?page=4&limit=100`):** Simple, but if a row is inserted/deleted while syncing, page boundaries shift and you miss or duplicate rows. Also slows down (`OFFSET 100000`) in SQL databases.
- **Cursor (`?cursor=abc123&limit=100`):** Passes an opaque pointer (`next_cursor` or last seen `(updated_at, id)`). Fast and immune to row shifts during syncs.

```python
async def iter_all_records(client: httpx.AsyncClient, base_url: str, headers: dict[str, str]):
    cursor: str | None = None
    while True:
        params = {"limit": 100}
        if cursor:
            params["cursor"] = cursor

        resp = await client.get(base_url, headers=headers, params=params, timeout=15.0)
        resp.raise_for_status()
        page = resp.json()

        for item in page.get("data", []):
            yield item

        cursor = page.get("next_cursor")
        if not cursor:
            break
```

---

## 5. Webhooks (Event-Driven Integrations)

Instead of polling an API every minute, **webhooks** push events (`ticket.created`, `doc.updated`) to your FastAPI endpoint over HTTP `POST`.

### Three Golden Rules for Webhook Receivers

1. **Verify the HMAC signature** against the **raw request bytes** (`await request.body()`) using `hmac.compare_digest` (constant-time check) so attackers cannot forge events.
2. **Return `200`/`202` fast**—enqueue heavy RAG indexing or LLM work onto a background queue (`Redis`/worker) instead of making Slack/Jira wait 15 seconds and time out.
3. **Deduplicate with event IDs**—providers guarantee *at-least-once* delivery and will resend the same webhook on network blips.

```python
import hashlib
import hmac
from fastapi import FastAPI, Header, HTTPException, Request

app = FastAPI()
WEBHOOK_SECRET = b"whsec_replace_from_env"


@app.post("/webhooks/crm", status_code=202)
async def receive_crm_webhook(
    request: Request,
    x_signature: str = Header(...),
):
    raw_body = await request.body()
    expected = hmac.new(WEBHOOK_SECRET, raw_body, hashlib.sha256).hexdigest()

    if not hmac.compare_digest(expected, x_signature):
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    event = await request.json()
    # TODO: check event["id"] in Redis/Postgres to ignore duplicates, then enqueue work
    return {"accepted": True, "event_id": event.get("id")}
```

---

## Practice Questions

### Q1. You parse a webhook JSON payload with a Pydantic model, re-serialize it with `json.dumps(...)`, and compute HMAC-SHA256—why does signature verification fail?
::: details Show Answer
Re-serializing alters key ordering, whitespace, float formatting, and Unicode escaping compared to the exact bytes the sender signed. **Always verify the HMAC signature against the exact raw bytes (`await request.body()`) before parsing JSON.**
:::

### Q2. A client sync script fetches 50,000 CRM records with `OFFSET`/`LIMIT` pagination, and operators notice missing records whenever new tickets arrive during the sync. Why?
::: details Show Answer
Inserting a new row at the top of a sorted table shifts all subsequent rows down by 1, causing the next `OFFSET` page to skip rows at the boundary. Switch to **cursor/keyset pagination** (`WHERE (updated_at, id) > (:last_ts, :last_id)`).
:::

### Q3. Why is naive `await asyncio.sleep(2 ** attempt)` without jitter risky when a downstream Azure OpenAI or CRM endpoint recovers from a 30-second outage?
::: details Show Answer
All failing workers compute the exact same retry timestamps (`2s`, `4s`, `8s`) and hit the recovering server simultaneously in synchronized spikes, knocking it back down. Adding random jitter spreads retries smoothly over time.
:::

---

**Next:** [2.4 Databases & SQL →](/roadmap/phase-02-backend-apis-databases/04-databases-and-sql)
