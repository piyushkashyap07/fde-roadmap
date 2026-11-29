# 3.2 AI & LLM Basics

## Why an FDE Needs This

Enterprise clients often treat LLMs like deterministic databases—expecting exact math, zero latency, and unlimited context. Understanding **how Transformers generate tokens**, why **sampling parameters (`temperature` / `top_p`)** control randomness, why **context windows degrade long before hitting 100% capacity**, and what drives **TTFT vs. throughput & cost** lets you set realistic SLAs and architect fast, accurate systems.

---

## Core Topics Checklist

- **AI Hierarchy:** AI vs. Machine Learning vs. Deep Learning vs. Generative AI / Foundation Models
- **Transformer Intuition:** Subword tokenization (BPE), embeddings, **Self-Attention** (`O(n^2)` compute vs. sequence length `n` + KV Cache during decoding)
- **Generation Mechanics:** Autoregressive next-token prediction, **`temperature`**, **`top_p`**, `max_tokens`, `stop` sequences, seed/determinism
- **Operational Realities:** **TTFT (Time-to-First-Token)** vs. **Tokens/sec**, prefill vs. decode phases, prompt vs. output token pricing, hallucinations vs. knowledge cutoffs

---

## 1. AI vs. ML vs. Deep Learning vs. LLMs

```mermaid
flowchart LR
    AI["Artificial Intelligence\n(Rules, Search, Planning)"] --> ML["Machine Learning\n(Linear/XGBoost on Tabular Data)"]
    ML --> DL["Deep Learning\n(Neural Networks: Vision, Speech)"]
    DL --> LLM["Foundation Models & LLMs\n(Transformers pretrained on internet-scale text)"]
```

- **Pretraining:** Next-token prediction across trillions of tokens teaches grammar, facts, and reasoning patterns.
- **Instruction Tuning / RLHF / DPO:** Aligns the base completion model into a helpful assistant that follows `system` instructions and refuses unsafe requests.

---

## 2. Tokenization, Self-Attention & Why Context Costs Money

LLMs do **not** read characters or whole words—they split text into subword **tokens** (~4 English characters or ~0.75 words on average; code/JSON and non-English scripts often take more tokens!).

- **Prefill Phase (Parallel):** Processing your input prompt (`system` + RAG chunks + user message) runs self-attention across all input tokens in parallel (`TTFT` depends heavily on input prompt size!).
- **Decode Phase (Serial):** Generating output tokens happens **one token at a time** (reusing the cached **KV Cache**), which is why **output tokens typically cost 3–5× more** and dominate total latency.

::: tip Count Tokens Before Sending Prompts
Never guess token length by `len(text.split())`. Use **`tiktoken`** (for OpenAI/Azure OpenAI) or the provider's `count_tokens` API before hitting context limits or getting hit by surprise token bills.
:::

```python
import tiktoken

enc = tiktoken.encoding_for_model("gpt-4o")
tokens = enc.encode("Forward Deployed Engineer building RAG systems")
print(len(tokens), tokens)
```

---

## 3. Sampling Controls (`temperature`, `top_p`, `max_tokens`)

At each generation step, the model outputs a probability distribution over the entire vocabulary:
- **`temperature` (`0.0` to `2.0`):** Scales logits before softmax.
  - Use **`0.0`–`0.2`** for classification, SQL generation, JSON extraction, and RAG grounding.
  - Use **`0.7`–`0.9`** only for brainstorming, copywriting, or creative synthesis.
- **`top_p` (nucleus sampling):** Restricts choices to the smallest token set whose cumulative probability >= `top_p` (leave at `1.0` if tuning `temperature`; avoid changing both aggressively at once).
- **`max_tokens`:** Caps output tokens (not input tokens!)—always set a sensible ceiling so a runaway loop cannot exhaust budgets or latency budgets.

---

## 4. Hallucinations & The 3 Root Causes

LLMs are calibrated to produce **plausible continuations**, not verified truth:
1. **Parametric Knowledge Gaps:** Asking about private company docs or post-cutoff events -> fix with **RAG (Phase 4)** or **Tool Calling (Phase 6)**.
2. **Ambiguous / Under-specified Prompts:** Model guesses missing business rules -> fix with explicit rules + **"If not found in context, reply 'I don't know'"**.
3. **Long-Context Dilution ("Lost in the Middle"):** Stuffing 80k tokens of noisy logs hides the relevant 3 lines -> fix with **Context Engineering (3.6)** and reranking.

---

## Practice Questions

### Q1. A customer sends a 4,000-token RAG prompt and asks for a 50-token JSON answer, and complains `TTFT` is 2.5s while another endpoint with a 200-token prompt streams in 0.4s—even though both generate 50 output tokens. Why?
::: details Show Answer
**TTFT (Time-to-First-Token)** is dominated by the **Prefill phase** over all input tokens (`4,000` vs. `200`). Reducing prompt bloat (trimming unused RAG chunks and enabling **prompt caching** on shared static `system` prefixes) cuts TTFT dramatically.
:::

### Q2. Should you set `temperature=0.0` expecting 100% bit-identical outputs on every single API call across distributed GPUs?
::: details Show Answer
No. Lowering `temperature=0.0` minimizes sampling randomness dramatically, but floating-point non-determinism across dynamic GPU batching (MoE routing, parallel reduction order) can still cause occasional slight variations—always validate outputs structurally with Pydantic instead of assuming string-level determinism.
:::

---

**Next:** [3.3 LLM API Usage →](/roadmap/phase-03-ml-and-llm-engineering/03-llm-api-usage)
