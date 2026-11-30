# 6.6 Multi-Agent Systems

## Why an FDE Needs This

Every framework demo pushes a "5-agent crew" (`Researcher + Analyst + Writer + Critic + Manager`) for tasks one clean prompt + 3 tools can solve in 1.5 seconds. Knowing **when a multi-agent split genuinely pays off (context isolation & least-privilege tool scoping)**—and how to avoid the "telephone game" and ping-pong delegation loops—makes your architectures vastly faster and more reliable.

---

## Core Topics Checklist

- **Why Split Agents (Valid Reasons):** Context window isolation (preventing noisy sub-task HTML/logs from polluting root context), **strict tool/permission boundaries** (SQL agent gets read-only DB tool; Ops agent needs HITL approval), distinct model tiers
- **Topologies:** **Supervisor–Worker**, Peer **Handoff** (triage -> billing/technical), Hierarchical teams
- **Communication Hygiene:** Passing **typed Pydantic artifacts / state slices** rather than summarizing 5× in prose ("telephone game" drift)
- **Failure Modes:** Infinite delegation ping-pong (`Agent A -> Agent B -> Agent A`), duplicated tool calls, and cascading cost multipliers

---

## 1. Supervisor–Worker Topology (`LangGraph`)

```mermaid
flowchart TD
    User["User Request"] --> Sup["Supervisor Agent\n(Routes & Merges Final Output)"]
    Sup -- "Task: Pull SQL Revenue" --> SQL["SQL Worker\n(Only Read-Only DB Tool)"]
    Sup -- "Task: Search Legal PDFs" --> RAG["Policy RAG Worker\n(Only Hybrid Search Tool)"]
    SQL -- "Structured Table JSON" --> Sup
    RAG -- "Cited Excerpts" --> Sup
```

### Three Rules That Make Multi-Agent Work in Production

1. **Always Prefer `1 Agent + Subroutines` First:** Add a second independent agent *only* when prompt/tool bloat or context isolation proves single-agent accuracy is dropping!
2. **Isolate Worker Context Windows:** Give the sub-worker **only the specific subtask + its 2–3 scoped tools**, and return **compact structured JSON** back to the Supervisor—not the worker's raw 10,000-token debugging trace.
3. **Hard-Cap Handoffs (`max_delegations=4`):** Track delegation counts in `State`; if agents bounce a ticket back and forth twice without progress, break immediately to a deterministic fallback or human escalation.

---

## Practice Questions

### Q1. A support team builds a multi-agent bot with 4 agents where every sub-agent forwards natural-language summaries up and down the chain. On simple 2-step tickets, latency hits 14 seconds and key invoice IDs get garbled mid-chain. Why?
::: details Show Answer
1. **Serialization Overhead:** 4 chained LLM calls multiply latency and token bills.
2. **"Telephone Game" Context Loss:** Summarizing details through multiple prose hops drops exact IDs (`INV-8831`). Fix by flattening into **1 agent with clean tools** (or passing raw exact Pydantic JSON/state IDs directly between Supervisor and Workers without re-summarizing).
:::

### Q2. What is the single strongest *security* reason to split a Read-Only Research Agent from an Action Execution Agent?
::: details Show Answer
**Prompt-injection containment!** A Research Agent scraping untrusted external web pages or emails should have **zero write/mutation tools** in its session (`send_email`, `refund`, `delete_user`). Even if an email injects malicious instructions, it physically cannot call sensitive side-effect tools without passing through a separate, strict policy/HITL boundary.
:::

---

**Next:** [6.7 Agent Frameworks →](/roadmap/phase-06-ai-agents/07-agent-frameworks)
