# 3.6 Context Engineering

## Why an FDE Needs This

Even when a model advertises a 128k–1M token window, **dumping 100k tokens of raw HTML, verbose tool payloads, and stale chat messages ruins reasoning accuracy and balloons latency & cost**. Context Engineering is the discipline of dynamically assembling the **minimal, highest-signal token set** inside a strict budget for every single model turn.

---

## Core Topics Checklist

- **Context Window Budgets:** Allocating explicit slices for `system`, conversation history, tool outputs, retrieved chunks, and output reserve
- **4 Core Failure Modes:** Context Poisoning (stale/wrong facts), Context Distraction, Context Confusion (irrelevant tools/docs), Context Clash (contradictory policies)
- **Optimization Techniques:** Compaction/summarization, tool-output trimming, sliding-window vs. summary memory, **Prompt Caching** (static prefix first!)
- **Ordering Matters:** Fighting the **"Lost in the Middle"** effect by putting critical instructions/evidence at the top and bottom

---

## 1. Designing an Explicit Token Budget

```mermaid
flowchart LR
    Budget["Total Model Window\ne.g. 32k Working Cap"] --> Sys["Static System + Tools\n(~2k tokens, Cached)"]
    Budget --> Ret["Top-K Reranked Evidence\n(~8k tokens)"]
    Budget --> Hist["Recent Turns + Summary\n(~4k tokens)"]
    Budget --> Out["Output Reserve\n(~2k tokens)"]
```

Notice two crucial engineering rules:
1. **Static Prefix First (Prompt Caching):** Keep unchanging system rules and tool schemas at the exact start of the prompt—dynamic timestamps (`Current time: 23:41:02`), tenant metadata, or retrieved chunks go *afterward* so cloud providers (`Azure OpenAI`, `Anthropic`, `Gemini`) hit **KV Prompt Cache** discounts (`50%–90%` cheaper + faster TTFT)!
2. **Never Let History Starve Evidence:** Trim or summarize old conversation turns deterministically using `tiktoken` *before* cutting current retrieved RAG chunks or user instructions.

---

## 2. Deterministic Context Trimming in Python

```python
import tiktoken


def fit_messages_to_budget(
    system_prompt: str,
    history: list[dict[str, str]],
    user_message: str,
    max_input_tokens: int = 8000,
    model: str = "gpt-4o",
) -> list[dict[str, str]]:
    """Keep system + latest user message guaranteed; pack most recent history turns within budget."""
    enc = tiktoken.encoding_for_model(model)

    def count(msg: dict[str, str]) -> int:
        return len(enc.encode(msg["content"])) + 6  # role/framing overhead

    sys_msg = {"role": "system", "content": system_prompt}
    usr_msg = {"role": "user", "content": user_message}
    remaining = max_input_tokens - count(sys_msg) - count(usr_msg)

    kept_history: list[dict[str, str]] = []
    for msg in reversed(history):
        cost = count(msg)
        if remaining - cost < 0:
            break
        kept_history.append(msg)
        remaining -= cost

    return [sys_msg, *reversed(kept_history), usr_msg]
```

---

## 3. Keeping Tool Outputs & Multi-Turn State Clean

- **Mask / Truncate Giant Tool Outputs:** A raw CRM or Jira API response often contains 400 lines of unused internal URLs and timestamps. Project only the 4 fields the LLM actually needs (`id`, `title`, `status`, `assignee`)—cutting tokens 10×!
- **Compact Long Sessions:** After every ~10 user turns or when history crosses 4k tokens, summarize older turns into a structured `<session_summary>` state block (*user goal, confirmed facts, open questions*) and drop the old raw messages.
- **Prune Irrelevant Tools:** Passing 50 MCP tool schemas on every turn causes tool confusion and eats 4,000+ input tokens; expose only the 3–8 tools relevant to the user's active workflow.

---

## Practice Questions

### Q1. An engineer prepends `f"Today is {datetime.now().isoformat()} | User: {user_id}\n"` at line 1 of a 3,000-token `system` prompt. Why does Azure OpenAI Prompt Caching stop giving cache hits?
::: details Show Answer
Prompt caching matches **exact static token prefixes** from index 0. Putting a per-second timestamp or per-user ID at line 1 invalidates the entire prefix on every request! Keep the static rules and tool definitions first, and move dynamic timestamps/user metadata to the end of the context (right before the `user` query).
:::

### Q2. A SQL agent retrieves a 5,000-row JSON table inside its tool output and immediately starts ignoring earlier formatting instructions. What happened, and how do you prevent it?
::: details Show Answer
**Context Distraction / Overflow:** The massive unfiltered tool payload flooded the attention window and pushed instructions out of focus. Enforce a strict tool wrapper cap (e.g., `LIMIT 25` rows + total count summary + column projection) and prompt the model to refine its query when truncated.
:::

---

**Next:** [3.7 LLM Application Design →](/roadmap/phase-03-ml-and-llm-engineering/07-llm-application-design)
