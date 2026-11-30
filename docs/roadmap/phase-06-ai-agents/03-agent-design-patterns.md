# 6.3 Agent Design Patterns

## Why an FDE Needs This

Knowing the five core **Agentic Design Patterns** lets you pick the exact balance between latency, cost, and reasoning depth for every enterprise workflow—instead of forcing a slow ReAct loop onto everything.

---

## Core Topics Checklist

- **ReAct (Reason + Act):** Step-by-step interleaved thought + tool call + observation loop
- **Router + Specialized Branches:** Fast classifier directs queries to specialized RAG, SQL, or Escalation handlers
- **Parallel Fan-Out / Evaluator-Optimizer:** Running independent checks concurrently and critiquing outputs against explicit rubrics (**Reflection**)
- **Planner–Executor:** Generating an explicit multi-step plan upfront, executing tasks cleanly (often with cheaper worker models), and re-planning only when steps fail

---

## 1. Visual Pattern Comparison

```mermaid
flowchart TD
    subgraph Router["Router Pattern (Lowest Latency)"]
        In1["Query"] --> Cls["Mini Classifier"]
        Cls --> SQL["SQL Path"]
        Cls --> RAG["RAG Path"]
    end

    subgraph PlanExec["Planner–Executor (Complex Research)"]
        In2["Complex Task"] --> Plan["Planner (Frontier Model)"]
        Plan --> W1["Step 1..N (Parallel / Mini Workers)"]
        W1 --> Crit["Reflection / Verifier"]
        Crit -- "Gaps Found" --> Plan
    end
```

---

## 2. Choosing the Right Pattern

| Pattern | When to Use | Latency / Cost | Key Guardrail |
| :--- | :--- | :--- | :--- |
| **Router** | Distinct intents (`billing_sql`, `policy_rag`, `human_handoff`) | **Lowest** (`1` mini call + `1` handler) | Explicit fallback/unclear route |
| **Parallel Fan-Out** | Independent subtasks (check 3 systems or run 3 RAG sub-queries at once) | **Fast** (`asyncio.gather` runs concurrently) | `Semaphore` + partial failure handling |
| **ReAct Loop** | Interactive multi-step troubleshooting where next step depends on previous tool output | Medium–High | Strict `max_steps` cap & duplicate-call blocker |
| **Planner–Executor** | Long reports, deep code refactors, multi-doc due diligence | High | Validate plan schema before starting; cap re-plans (`<= 2`) |
| **Reflection / Critic** | Generating high-stakes SQL, Cypher, code, or executive memos | Adds `1` extra pass | Use **deterministic checks first** (SQL `EXPLAIN`, Ruff, Pydantic) before paying an LLM critic! |

---

## 3. Code Example: Deterministic + Reflection Critic Loop

Always verify code/SQL/JSON **deterministically first** (`sqlite`/`postgres EXPLAIN` or Pydantic) before asking an LLM to critique:

```python
async def generate_verified_sql(llm_client, question: str, validate_sql_fn, max_retries: int = 2) -> str:
    feedback = ""
    for _ in range(max_retries + 1):
        prompt = f"Question: {question}\n{feedback}"
        sql = await llm_generate_sql(llm_client, prompt)
        ok, err = validate_sql_fn(sql)  # Runs Postgres EXPLAIN + read-only parser
        if ok:
            return sql
        feedback = f"Previous SQL failed check: {err}. Fix the query."
    raise ValueError(f"Could not produce valid SQL after retries: {feedback}")
```

---

## Practice Questions

### Q1. An FDE runs an LLM "Reflection Critic" to check whether generated JSON matches 5 required schema keys and whether numbers sum cleanly—costing an extra 1.2s per call. What is a faster, `$0` replacement?
::: details Show Answer
Replace the LLM critic for structural and arithmetic checks with **Pydantic Structured Outputs (`response_format`) + `@model_validator`**. Deterministic Python checks run in `< 1ms` with zero extra LLM cost, reserving LLM critics strictly for subjective quality checks (tone, rubric completeness).
:::

### Q2. In a Planner–Executor workflow investigating a customer incident across Datadog logs, GitHub PRs, and Jira tickets, how do you cut end-to-end latency in half?
::: details Show Answer
Execute independent plan steps **concurrently** (`asyncio.gather` across Datadog, GitHub, and Jira reads) rather than serially inside a single-threaded ReAct loop, and run routine summarization steps on a fast mini model while keeping only final synthesis on a frontier model.
:::

---

**Next:** [6.4 LangGraph →](/roadmap/phase-06-ai-agents/04-langgraph)
