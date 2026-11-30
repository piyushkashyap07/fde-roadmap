# 6.7 Agent Frameworks

## Why an FDE Needs This

Frameworks accelerate prototypes, **but heavy opaque abstractions become debugging nightmares when an enterprise client asks why an agent failed at 2 AM**. Knowing when to write **plain Python + Pydantic + `httpx`** vs. **LangGraph** vs. **OpenAI Agents SDK** lets you ship maintainable code instead of fighting framework magic.

---

## Core Topics Checklist

- **4 Tiers Compared:** Raw Python + Official SDKs vs. **LangGraph** (primary) vs. **OpenAI Agents SDK** vs. **LangChain / LlamaIndex**
- **Decision Matrix:** State durability, HITL interrupts, debuggability, lock-in risk, and team handoff simplicity
- **Rule Against Premature Abstraction:** Never install a 50-package chain library just to make 1 chat completion + Pydantic parse call!

---

## 1. Framework Decision Matrix for FDEs

| Approach | Strengths | Weaknesses | Recommended Use Case |
| :--- | :--- | :--- | :--- |
| **Raw Python + Official SDK** (`openai`, `httpx`, Pydantic) | Zero magic, full control over prompts/HTTP/retries, trivial to unit test | Must write your own checkpointing if graphs pause across hours | **Single-pass RAG, routers, structured extraction, simple 1–2 tool APIs** |
| **LangGraph** *(Primary Agent Choice)* | Explicit state machine (`StateGraph`), built-in `PostgresSaver` checkpoints, native `interrupt()` HITL, clean streaming | Slight boilerplate defining `State` & edges upfront | **Multi-step workflows, cyclic retries, Human-in-the-Loop, multi-agent graphs** |
| **OpenAI Agents SDK** | Ultra-lightweight Python primitives (Tools, Handoffs, Guardrails), clean tracing | Tied primarily to OpenAI/compatible style without rich graph checkpointing | **Rapid lightweight tool/handoff prototypes** |
| **LangChain / LlamaIndex** | Large ecosystem of document loaders & splitters (`langchain_text_splitters`) | Legacy chains hide exact prompts and change APIs frequently | Use **only targeted utility libraries** (text splitters, loaders)—avoid opaque mega-chains in prod! |

---

## 2. How to Avoid Framework Lock-In in Client Handoffs

1. **Keep Business Logic & Prompts in Plain Python:** Write your RAG retrieval, Pydantic schemas, SQL queries, and `system` prompts in clean framework-agnostic modules (`services/rag.py`, `tools/crm.py`).
2. **Use LangGraph Purely as the Orchestration Shell:** Thin nodes simply invoke your framework-independent services—so upgrading models or swapping orchestration later touches only 1 file (`graph.py`).

---

## Practice Questions

### Q1. An engineer uses a high-level "All-in-One RAG Agent Chain" wrapper to answer PDF questions, and the client complains citations are wrong—but the engineer can't even inspect the exact prompt or top-K scores sent to GPT-4o. What went wrong?
::: details Show Answer
Opaque chain wrappers hide the raw prompt, retrieval scores, and chunk formatting behind 6 layers of internal callbacks. Either inspect/log raw messages explicitly via **Langfuse / OpenTelemetry** or replace the magic wrapper with **30 lines of transparent Python** calling `pgvector` + `client.beta.chat.completions.parse()`.
:::

### Q2. When does **LangGraph** clearly beat writing a raw Python `while` loop from scratch?
::: details Show Answer
When workflows need **durable state across restarts or hours** (e.g., pausing via `interrupt()` for a human manager to click "Approve" on Slack 4 hours later), complex **conditional cycles + fan-out branches**, or time-travel debugging across `PostgresSaver` checkpoints.
:::

---

**Next:** [6.8 Human-in-the-Loop (HITL) →](/roadmap/phase-06-ai-agents/08-human-in-the-loop)
