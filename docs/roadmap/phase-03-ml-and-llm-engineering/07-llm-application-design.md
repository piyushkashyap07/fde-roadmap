# 3.7 LLM Application Design

## Why an FDE Needs This

Turning a raw LLM call into a shippable enterprise product means connecting everything from **Phases 2 & 3**: **FastAPI SSE streaming**, **PostgreSQL conversation persistence** (never keeping chat threads in a Python dict that wipes on restart!), **Redis short-term caching/rate-limiting**, **Pydantic validation**, and a **Model Router** that balances cost, latency, and quality.

---

## Core Topics Checklist

- **Persistent Chat State:** Storing `conversations` + `messages` (`tenant_id`, `role`, `content`, `tokens`, `model_used`) in PostgreSQL (and recent turns cached in Redis)
- **Model Routing & Fallbacks:** Routing simple intent/extraction to fast mini models and complex reasoning to frontier models, plus multi-region fallback
- **End-to-End FastAPI Streaming Pattern:** Persist user message -> load budgeted history -> stream tokens via SSE -> persist completed assistant reply + token usage cleanly
- **Guardrails & Telemetry:** Input/output validation hooks, latency/cost tracking, and human-feedback capture (`thumbs_up`/`thumbs_down`)

---

## 1. Production Architecture for an LLM Chat Service

```mermaid
sequenceDiagram
    participant UI as Web / Client App
    participant API as FastAPI Chat Service
    participant DB as PostgreSQL (Messages)
    participant LLM as Azure OpenAI (Stream)

    UI->>API: POST /chats/{id}/messages
    API->>DB: Save user message + fetch recent turns
    API->>API: fit_messages_to_budget()
    API->>LLM: chat.completions.create(stream=True)
    loop Token by Token
        LLM-->>API: delta token
        API-->>UI: SSE data: token
    end
    LLM-->>API: final chunk + token usage
    API->>DB: Save assistant message + usage + latency_ms
```

---

## 2. Database Schema & Persistence Gotchas

Keep conversations multi-tenant and auditable from Day 1:

- `conversations(id, tenant_id, user_id, title, created_at)`
- `messages(id, conversation_id, role, content, model, prompt_tokens, completion_tokens, latency_ms, created_at)`
- **Gotcha during SSE disconnects:** If the client closes their browser tab halfway through an SSE response (`asyncio.CancelledError`), wrap DB persistence carefully (or handle disconnect cleanly) so orphaned half-written turns are either marked `aborted` or flushed cleanly without crashing the worker.

---

## 3. Clean FastAPI + Budget + Streaming Handler

```python
import time
from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)


@app.post("/chats/{chat_id}/stream")
async def stream_chat(chat_id: str, payload: ChatRequest):
    # 1. Verify tenant access & chat ownership in DB (omitted for brevity)
    # 2. Persist user turn & build budgeted history with fit_messages_to_budget()
    started = time.perf_counter()

    async def event_stream():
        full_reply: list[str] = []
        usage = {"in": 0, "out": 0}
        try:
            stream = await client.chat.completions.create(
                model="gpt-4o-mini",
                temperature=0.2,
                messages=[
                    {"role": "system", "content": "Be concise and cite facts only."},
                    {"role": "user", "content": payload.message},
                ],
                stream=True,
                stream_options={"include_usage": True},
            )
            async for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    tok = chunk.choices[0].delta.content
                    full_reply.append(tok)
                    yield f"data: {tok}\n\n"
                elif chunk.usage:
                    usage["in"] = chunk.usage.prompt_tokens
                    usage["out"] = chunk.usage.completion_tokens

            latency_ms = round((time.perf_counter() - started) * 1000, 1)
            # 3. Persist "".join(full_reply), usage, and latency_ms to PostgreSQL
            yield f"data: [DONE:{latency_ms}ms]\n\n"
        except Exception as exc:
            # HTTP 200 headers are already sent—emit a typed SSE error event cleanly
            yield f'event: error\ndata: {{"detail": "{exc}"}}\n\n'

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"X-Accel-Buffering": "no"},
    )
```

---

## 4. Simple Two-Tier Model Router

Never send 100% of requests to your most expensive model:
1. Run fast heuristic checks or a `gpt-4o-mini` router (`< 250ms`, `~$0.15/1M` tokens) to classify intent (`faq_lookup` vs. `complex_synthesis` vs. `out_of_scope`).
2. Route simple lookups and structured extraction to the mini model; escalate multi-document synthesis or complex code/reasoning to the frontier model (`gpt-4o` / `Claude Sonnet`).

---

## Practice Questions

### Q1. A client deploys your FastAPI chatbot with 3 container replicas behind a load balancer, storing `HISTORY: dict[str, list]` in Python memory. Half the follow-up replies suddenly forget the previous question. Why?
::: details Show Answer
HTTP requests load-balance across all 3 container instances: Turn 1 hit Replica A's RAM while Turn 2 landed on Replica B (which has an empty `HISTORY` dict!). **Always store conversation state externally in PostgreSQL (and/or Redis)** so every backend replica stays completely stateless.
:::

### Q2. In the SSE snippet above, why does `event_stream()` yield `event: error` instead of raising `HTTPException(status_code=500)` inside the generator?
::: details Show Answer
Once FastAPI starts yielding bytes from `StreamingResponse`, the HTTP `200 OK` status line and headers have already been sent over the wire—you can no longer retroactively send a `500` HTTP status! Instead, emit a structured SSE error event (e.g., `event: error\ndata: {"message": "..."}\n\n`) so the frontend UI renders a graceful retry prompt cleanly.
:::

---

**Next:** [Phase 3 Overview & Checkpoint Project →](/roadmap/phase-03-ml-and-llm-engineering/) | [Phase 4 — RAG Systems →](/roadmap/phase-04-rag/)
