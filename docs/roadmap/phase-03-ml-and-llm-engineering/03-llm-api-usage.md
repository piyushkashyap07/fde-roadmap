# 3.3 LLM API Usage

## Why an FDE Needs This

Calling an LLM in a notebook (`client.chat.completions.create(...)`) takes 5 lines. Calling LLMs in **production enterprise deployments** requires using **Azure OpenAI / cloud-hosted endpoints**, async non-blocking clients inside FastAPI, **token streaming (SSE)**, **exponential backoff on `429` TPM limits**, timeouts, and strict **per-request token & USD cost tracking**.

---

## Core Topics Checklist

- **Provider SDKs:** `AsyncAzureOpenAI` / `AsyncOpenAI` (Azure-first enterprise data residency + ZDR vs. public endpoints)
- **Message Roles:** `system` (instructions/policy), `user` (task + untrusted input), `assistant` (prior replies / few-shot examples), `tool` (function call results)
- **Streaming Responses:** `stream=True` + yielding incremental deltas to FastAPI `StreamingResponse`
- **Resilience & Quotas:** Handling `429 RateLimitError` (RPM & **TPM** quotas), `APITimeoutError`, circuit breaking & regional deployment fallback
- **Cost & Usage Observability:** Capturing `usage.prompt_tokens`, `usage.completion_tokens`, and `stream_options={"include_usage": True}`

---

## 1. Enterprise Async Client Setup (Azure OpenAI + OpenAI Pattern)

Always reuse an async client (`AsyncAzureOpenAI`) inside FastAPI rather than instantiating blocking clients per request:

```python
import os
from openai import AsyncAzureOpenAI

# Azure OpenAI deployment keeps data inside your client's Azure VNet / region
client = AsyncAzureOpenAI(
    azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
    api_key=os.environ["AZURE_OPENAI_API_KEY"],  # Or use DefaultAzureCredential + token provider
    api_version="2024-10-21",
    timeout=20.0,
    max_retries=3,  # Built-in exponential backoff for transient 429/5xx
)


async def ask_llm(system_prompt: str, user_prompt: str) -> dict:
    resp = await client.chat.completions.create(
        model="gpt-4o-mini",  # Azure deployment name
        temperature=0.1,
        max_tokens=400,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )
    choice = resp.choices[0].message.content or ""
    return {
        "answer": choice,
        "prompt_tokens": resp.usage.prompt_tokens if resp.usage else 0,
        "completion_tokens": resp.usage.completion_tokens if resp.usage else 0,
    }
```

---

## 2. Streaming Tokens Through FastAPI (`SSE`)

When streaming (`stream=True`), providers skip `usage` by default unless you pass **`stream_options={"include_usage": True}`** so you still log exact token billing on the final chunk:

```python
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def stream_completion(question: str):
    stream = await client.chat.completions.create(
        model="gpt-4o-mini",
        temperature=0.2,
        messages=[
            {"role": "system", "content": "Answer concisely using bullet points."},
            {"role": "user", "content": question},
        ],
        stream=True,
        stream_options={"include_usage": True},
    )

    async for chunk in stream:
        if chunk.choices and chunk.choices[0].delta.content:
            token = chunk.choices[0].delta.content
            yield f"data: {token}\n\n"
        elif chunk.usage:
            # Final chunk carries total token counts for billing / Langfuse tracing
            print(f"Tokens used -> in={chunk.usage.prompt_tokens} out={chunk.usage.completion_tokens}")

    yield "data: [DONE]\n\n"


@app.get("/chat/stream")
async def chat_stream(q: str):
    return StreamingResponse(
        stream_completion(q),
        media_type="text/event-stream",
        headers={"X-Accel-Buffering": "no"},  # Prevent Nginx/proxy buffering
    )
```

---

## 3. Rate Limits, Timeouts & Cost Controls

Enterprise LLM quotas enforce **both** **RPM (Requests Per Minute)** and **TPM (Tokens Per Minute)**—and `max_tokens` reserves against your TPM quota up front!

| Failure / Cost Trap | Production Fix |
| :--- | :--- |
| Setting `max_tokens=4096` for a 50-token classification task | Set `max_tokens=100` so you don't reserve 40× unnecessary TPM quota |
| Running GPT-4o on simple classification/extraction | **Model Routing:** Use fast mini/flash models for extraction/routing (`~15×` cheaper) and reserve frontier models for complex synthesis |
| Single-region `429` throttling spikes | Configure multi-region deployments (`eastus` -> fallback `swedencentral`) or a gateway (LiteLLM / Azure APIM) |
| Untracked runaway loops | Log `prompt_tokens`, `completion_tokens`, latency, and `tenant_id` on every call; add per-tenant daily budget caps in Redis |

---

## Practice Questions

### Q1. Your batch pipeline sends 800-token prompts and only expects 50-token outputs, yet Azure OpenAI returns `429 RateLimitError` much earlier than expected. Why?
::: details Show Answer
If `max_tokens` is omitted or left huge (e.g., `4096`), Azure OpenAI's TPM rate limiter counts **`prompt_tokens + max_tokens` (`800 + 4096 = 4,896` tokens)** per request against your quota upfront! Setting `max_tokens=100` immediately increases allowable throughput.
:::

### Q2. Why use `AsyncAzureOpenAI` / `AsyncOpenAI` instead of the synchronous `AzureOpenAI` client inside `async def` FastAPI routes?
::: details Show Answer
A synchronous client blocks the asyncio event loop thread for the entire 1–5 second HTTP wait to the LLM provider, stalling every other concurrent user on that worker. The `Async*` client yields control on `await` so one FastAPI worker can handle hundreds of concurrent streaming LLM connections cleanly.
:::

---

**Next:** [3.4 Prompt Engineering →](/roadmap/phase-03-ml-and-llm-engineering/04-prompt-engineering)
