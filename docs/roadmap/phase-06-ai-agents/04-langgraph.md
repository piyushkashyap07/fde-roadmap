# 6.4 LangGraph

## Why an FDE Needs This

Simple `for step in range(max_steps)` scripts break the moment you need **durable multi-minute execution, Postgres state persistence across FastAPI replicas, loops with conditional retries, or pausing cleanly for Human-in-the-Loop approval before executing a sensitive API write**. **LangGraph** models agent workflows explicitly as stateful directed graphs backed by durable **Checkpointers**.

---

## Core Topics Checklist

- **Core Primitives:** **`StateGraph`**, typed **`State`** (`TypedDict` / Pydantic with reducers like `Annotated[list, add_messages]`), **Nodes** (Python functions), **Edges** & **Conditional Edges**
- **Cycles & Routing:** Looping `agent -> tools -> agent` cleanly with explicit exit & step limits
- **Checkpointing & Persistence:** **`PostgresSaver`** (or `MemorySaver` in dev) keyed by `thread_id` so graphs survive restarts and FastAPI scale-outs
- **Interrupts & Resuming:** `interrupt(...)` / `Command(resume=...)` to pause execution before sensitive actions and resume days later from exact state!

---

## 1. Visual Graph Execution & Checkpointing

```mermaid
flowchart TD
    Start((START)) --> Plan["Node: reason_or_plan"]
    Plan --> Cond{"tool_calls?"}
    Cond -- "Read tool" --> Exec["Node: execute_tool"]
    Exec --> Plan
    Cond -- "High-risk write" --> HITL["interrupt(): Wait for Human Approval"]
    HITL -- "Command(resume=True)" --> Exec
    Cond -- "Final answer" --> End((END))
```

---

## 2. Stateful Graph + Durable Interrupt Pattern (`Python`)

```python
from typing import Annotated, TypedDict
from langgraph.checkpoint.memory import MemorySaver  # Use PostgresSaver in production!
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages
from langgraph.types import Command, interrupt


class SupportState(TypedDict):
    messages: Annotated[list, add_messages]
    proposed_refund_usd: float
    approved: bool


def draft_action(state: SupportState) -> dict:
    # Simulate proposing a $250 refund
    return {"proposed_refund_usd": 250.0}


def approval_gate(state: SupportState) -> dict:
    if state["proposed_refund_usd"] > 50.0:
        # Graph pauses cleanly here and persists state to PostgreSQL!
        decision = interrupt({"action": "refund", "amount_usd": state["proposed_refund_usd"]})
        return {"approved": bool(decision.get("approve", False))}
    return {"approved": True}


def execute_refund(state: SupportState) -> dict:
    msg = "Refund issued." if state["approved"] else "Refund declined by reviewer."
    return {"messages": [{"role": "assistant", "content": msg}]}


builder = StateGraph(SupportState)
builder.add_node("draft", draft_action)
builder.add_node("approve", approval_gate)
builder.add_node("execute", execute_refund)

builder.add_edge(START, "draft")
builder.add_edge("draft", "approve")
builder.add_edge("approve", "execute")
builder.add_edge("execute", END)

graph = builder.compile(checkpointer=MemorySaver())

# 1. Run until interrupt; 2. Resume later via same thread_id:
# config = {"configurable": {"thread_id": "ticket-904"}}
# graph.invoke({"messages": [...], "proposed_refund_usd": 0, "approved": False}, config)
# graph.invoke(Command(resume={"approve": True}), config)
```

---

## 3. LangGraph Production Best Practices

1. **Always Use `PostgresSaver` (Not `MemorySaver`) in Staging/Prod:** `MemorySaver` lives inside a single container's RAM and wipes on deploy or multi-replica load balancing.
2. **Enforce `recursion_limit`:** Pass `config={"configurable": {...}, "recursion_limit": 20}` to every `ainvoke`/`astream` so cyclic graphs fail safely instead of looping indefinitely.
3. **Make Nodes Idempotent Before/After `interrupt()`:** When LangGraph resumes an `interrupt()` node, it **re-executes that node from the top** up to `interrupt(...)`—never place non-idempotent API side effects *before* `interrupt()` inside the same node!

---

## Practice Questions

### Q1. An engineer places `send_slack_notification()` *above* `interrupt()` inside the same LangGraph node. When the human clicks "Approve" and `Command(resume=...)` runs, Slack receives two identical messages! Why?
::: details Show Answer
LangGraph's `interrupt()` works by checkpointing prior state and **re-running the interrupted node from its start** when `Command(resume=...)` is invoked (so `interrupt()` returns the resumed payload). Any non-idempotent side effect placed *before* `interrupt()` inside that node executes twice! Always isolate `interrupt()` cleanly or place side effects in a subsequent node.
:::

### Q2. Why does multi-replica FastAPI require `PostgresSaver` keyed by `thread_id`?
::: details Show Answer
Turn 1 (which hits `interrupt()`) might execute on FastAPI Container A, while the manager's approval click 2 hours later routes to Container B. Persisting graph checkpoints in PostgreSQL lets **any worker replica** reload exact state for `thread_id` and resume seamlessly.
:::

---

**Next:** [6.5 Agent Memory →](/roadmap/phase-06-ai-agents/05-agent-memory)
