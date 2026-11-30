# 6.2 Tool Calling

## Why an FDE Needs This

An LLM becomes genuinely useful in enterprise deployments when it can **query live databases, search Confluence, inspect logs, or draft Jira tickets via Tool Calling**. Nearly half of agent bugs happen at the tool boundary: ambiguous parameter descriptions, weak validation allowing bad SQL/IDs, exposed internal secrets, or raw Python tracebacks confusing the model.

---

## Core Topics Checklist

- **Tool Schema Design:** Clear docstrings, `Annotated[..., Field(description=...)]`, `Literal` enums, `strict=True` schemas
- **Pydantic Validation Before Execution:** Never execute unvalidated LLM arguments against APIs or DBs
- **Actionable Error Messages:** Returning constructive recovery hints (`"Unknown status 'DONE'; allowed: open, closed"`) instead of raw tracebacks
- **Authorization & Least Privilege:** Injecting `tenant_id` / `user_id` **server-side from auth context**, NEVER trusting them as LLM-supplied tool arguments!

---

## 1. Writing Clean, Unambiguous Tool Schemas

Treat tool definitions like UI buttons for the LLM: **clear names, non-overlapping purposes, and tight `Literal`/Pydantic constraints**:

```python
from typing import Annotated, Literal
from pydantic import BaseModel, Field


class SearchTicketsArgs(BaseModel):
    query: Annotated[str, Field(..., min_length=2, description="Keywords from error message or topic")]
    status: Literal["open", "in_progress", "resolved"] = "open"
    limit: Annotated[int, Field(default=10, ge=1, le=25, description="Max tickets to return (1-25)")]


def search_tickets(raw_args: dict, current_tenant_id: str) -> str:
    # 1. Validate LLM-generated args strictly before touching DB
    args = SearchTicketsArgs.model_validate(raw_args)

    # 2. Enforce tenant isolation server-side (LLM CANNOT override current_tenant_id!)
    rows = db_query(
        "SELECT id, title, status FROM tickets WHERE tenant_id = $1 AND status = $2 LIMIT $3",
        current_tenant_id,
        args.status,
        args.limit,
    )
    return format_compact_rows(rows)
```

---

## 2. Four Production Tool-Calling Rules

1. **Never Expose Sensitive Scope Arguments (`tenant_id`, `user_id`, `is_admin`):** If an LLM prompt injection tricks the model into calling `get_invoices(tenant_id="competitor")`, you have an immediate data breach. Bind tenant/user identity in Python closures/state **outside the tool schema**.
2. **Keep Active Tools Under ~8–12 Per Turn:** Passing 60 CRM + ERP + Slack tools at once degrades tool-selection accuracy and eats thousands of input tokens. Dynamically filter tools by workflow stage or user role.
3. **Return Compact, Actionable Tool Results (and Errors):**
   - Trim unused 50-field API JSON down to essential columns.
   - Catch validation errors and return friendly self-correction hints (*`"Date must be YYYY-MM-DD, got 'next Friday'"`*) so the agent fixes its call on the next turn.
4. **Separate Read Tools from Write Tools:** Tag mutating tools (`create_refund`, `delete_user`, `send_email`) explicitly so the orchestrator routes them through **Human-in-the-Loop approval (6.8)**.

---

## Practice Questions

### Q1. An engineer exposes `run_readonly_sql(sql: str, tenant_id: str)` directly to an LLM agent. Name two critical security flaws with this tool design.
::: details Show Answer
1. **`tenant_id` is LLM-controlled:** A prompt injection or model hallucination can pass another customer's `tenant_id`—identity/tenant scope must always be injected server-side from verified JWT/session state, never exposed as a tool argument.
2. **Unrestricted raw SQL string:** Even if labeled "readonly", an LLM could run `SELECT * FROM users` across unrestricted tables, expensive cross-joins (DoS), or write/DDL statements unless backed by a dedicated **read-only DB role + Row-Level Security (RLS) + query parser + timeout**.
:::

### Q2. Two tools in your agent are named `search_docs(query)` and `lookup_knowledge(topic)`, with nearly identical descriptions. What happens in production?
::: details Show Answer
The LLM guesses inconsistently between both tools or calls both redundantly, doubling latency. Merge overlapping tools into **one clear canonical tool** with explicit parameters (e.g., `search_knowledge(query, source_filter)`).
:::

---

**Next:** [6.3 Agent Design Patterns →](/roadmap/phase-06-ai-agents/03-agent-design-patterns)
