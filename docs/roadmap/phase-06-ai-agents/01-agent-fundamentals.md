# 6.1 Agent Fundamentals

## Why an FDE Needs This

Not every AI feature should be an autonomous agent! Giving an LLM an unbounded `while True:` tool loop when a deterministic Python pipeline or single RAG call would solve the problem **multiplies latency, token bills, and unpredictable production bugs**. Knowing when to build a **Workflow** vs. an **Agent**—and how to bound agent loops safely—separates senior FDEs from hype builders.

---

## Core Topics Checklist

- **Workflows vs. Agents:** Fixed deterministic orchestration vs. LLM-directed tool loops
- **The Agent Loop:** `Observe -> Think / Decide -> Act (Tool Call) -> Observe Output -> Repeat / Finish`
- **Core Building Blocks:** Reasoning model, Tool registry (with validation & permissions), Explicit **State**, **Memory**, and **Execution Guardrails**
- **Autonomy Spectrum:** Read-only lookup -> Draft proposal -> Side-effect with **Human-in-the-Loop (HITL)** -> Bounded autonomous run

---

## 1. Workflow vs. Agent (Pick the Simplest Pattern That Works)

```mermaid
flowchart LR
    Task["Enterprise Task"] --> Det{"Can steps be decided\nup front in code?"}
    Det -- Yes --> WF["Agentic Workflow\n(Router -> Parallel Calls -> Verifier)\nPredictable, Fast, Low Cost"]
    Det -- No --> Ag["Autonomous Agent Loop\n(Dynamic Tool Choice + State)\nNeeds Step Caps + Checkpoints + HITL"]
```

| Dimension | Structured Workflow | Open-Ended Agent |
| :--- | :--- | :--- |
| **Control Flow** | Python/LangGraph edges control routing | LLM decides which tool to call next and when to stop |
| **Latency & Cost** | Predictable (`1–3` LLM calls) | Variable (`2–15+` turns) |
| **Best Enterprise Fit** | Support triage, invoice extraction, single-pass RAG | Multi-step research, dynamic incident investigation, iterative coding |

---

## 2. Minimal Bounded Agent Loop in Python

Even a simple custom agent loop must enforce **`max_steps`** and handle unknown/failing tools without crashing:

```python
async def run_bounded_agent(client, tools: dict, messages: list[dict], max_steps: int = 6) -> str:
    for step in range(max_steps):
        resp = await client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            tools=[t.schema for t in tools.values()],
        )
        msg = resp.choices[0].message
        messages.append(msg)

        if not msg.tool_calls:
            return msg.content or ""

        for call in msg.tool_calls:
            fn = tools.get(call.function.name)
            result = fn.execute(call.function.arguments) if fn else "ERROR: Unknown tool"
            messages.append({"role": "tool", "tool_call_id": call.id, "content": str(result)})

    return "Stopped: reached maximum reasoning steps without final resolution."
```

---

## Practice Questions

### Q1. An enterprise client asks for an "autonomous customer-refund agent" that inspects orders in Postgres and sends Stripe refunds, yet 95% of cases follow clear 3-step policy rules (`check_order -> check_eligibility -> process_or_deny`). Should you build an open-ended ReAct agent or a deterministic workflow?
::: details Show Answer
Build a **deterministic state-machine workflow** (`check_order -> check_eligibility -> policy_gate -> HITL or refund`), using the LLM only for natural-language explanation or ambiguous customer edge cases. Deterministic workflows eliminate runaway loops, guarantee policy order, and are vastly cheaper and easier to audit.
:::

### Q2. Why must every production agent loop enforce an explicit `max_steps` (and total token/time budget)?
::: details Show Answer
When a tool returns an error or empty result, an unbounded agent can enter an infinite retry spiral (*"Let me search slightly differently..."* for 50 turns), burning thousands of tokens and tying up FastAPI/worker queues forever.
:::

---

**Next:** [6.2 Tool Calling →](/roadmap/phase-06-ai-agents/02-tool-calling)
