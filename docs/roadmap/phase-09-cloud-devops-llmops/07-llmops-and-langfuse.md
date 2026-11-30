# 9.7 LLMOps & AI Observability (Langfuse)

## Why an FDE Needs This

Standard APM tools (`Datadog`, `Azure Monitor`) tell you `/chat` returned `200 OK` in 2.4 seconds—**they cannot tell you that the retriever pulled irrelevant HR docs, the prompt burned 4,800 tokens, or users gave 40% thumbs-down after yesterday's prompt tweak!** **LLMOps (`Langfuse` / `LangSmith`)** gives you per-trace AI visibility, cost tracking, prompt versioning, online evals, and semantic caching.

---

## Core Topics Checklist

- **Full AI Trace Visibility:** Logging nested spans (`trace` -> `retrieval` chunks & scores -> `rerank` -> `llm_generation` prompt/output/tokens/USD cost -> `tool_calls`)
- **Closed-Loop Feedback:** Attaching user `thumbs_up`/`thumbs_down` + human HITL edits directly to the exact `trace_id`
- **Production Evals & Datasets:** Promoting real failed production traces straight into your **Golden Eval Dataset** (`4.9`)!
- **Cost Controls & Semantic Caching:** Tracking USD spend per `tenant_id`, caching frequent normalized queries in Redis, and alerting on cost/latency drift

---

## 1. Tracing FastAPI + LangGraph with `Langfuse`

Self-host **Langfuse** inside the client's Azure VNet (or use EU/US Cloud) so sensitive prompt telemetry stays compliant, and wrap generation spans cleanly:

```python
from langfuse import observe, langfuse_context


@observe()  # Automatically records latency, input/output, and nested child spans
async def answer_rag_question(tenant_id: str, user_id: str, question: str) -> str:
    langfuse_context.update_current_trace(
        user_id=user_id,
        tags=[tenant_id, "prompt:rag-v3"],
    )
    chunks = await retrieve_hybrid(tenant_id, question)
    answer = await synthesize_answer(question, chunks)
    return answer
```

*(Never pass raw unredacted PII into observability platforms without masking first—see **Module 8.4**!)*

---

## 2. Turning Production Failures Into Regression Tests

The single highest-leverage LLMOps habit:
1. Capture every `thumbs_down`, low online groundedness score, or fallback error with its `trace_id`.
2. Every week, review top 10 bad traces, anonymize them, and click **"Add to Eval Dataset"** (`golden_v4`).
3. Every future prompt or chunking change must beat the updated dataset in CI before shipping!

---

## Practice Questions

### Q1. A client complains your monthly Azure OpenAI bill tripled from `$1,200` to `$3,800` over 2 weeks with almost no increase in total user headcount. What LLMOps telemetry fields expose the exact cause in 1 minute?
::: details Show Answer
Group Langfuse/telemetry metrics by **`tenant_id`**, **`prompt_version`**, and **`model`** showing **average `prompt_tokens` vs. `completion_tokens` per trace**. Common culprits: an accidentally bumped `top_k` (`5 -> 20` chunks), a silent agent retry loop calling `gpt-4o` 6× per turn, or verbose raw JSON dumped into a tool response.
:::

### Q2. Why store `prompt_version` and `model` tags on every production LLM trace alongside user feedback scores?
::: details Show Answer
Without version tags linking feedback (`score=0`) to the exact prompt template, chunking config, and model snapshot that generated it, teams argue blindly over opinions instead of proving quantitatively (`rag-v2` lifted satisfaction from 71% -> 89%).
:::

---

**Next:** [9.8 Model Gateways & Self-Hosting (`LiteLLM`, `vLLM`, `Ollama`) →](/roadmap/phase-09-cloud-devops-llmops/08-model-gateways-and-self-hosting)
