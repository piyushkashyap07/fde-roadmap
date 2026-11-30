# 7.2 Building MCP Servers in Python

## Why an FDE Needs This

When a client asks your team to connect AI assistants safely to their internal Jira, Snowflake, or ERP APIs, wrapping those capabilities in a **well-typed, authenticated Python MCP Server** gives every agent a clean, reusable, auditable boundary.

---

## Core Topics Checklist

- **Official `mcp` Python SDK (`FastMCP`):** Defining `@mcp.tool()`, `@mcp.resource()`, type annotations & docstrings that become JSON Schemas automatically
- **Validation & Security:** Input validation via Pydantic `Field` / `Literal`, path-traversal guards, read-only SQL guards, and **server-side auth/tenant context**
- **Graceful Errors vs. Crashes:** Returning structured tool error payloads so LLMs self-correct instead of killing the MCP session
- **Production Operations:** Logging strictly to `stderr`, async `httpx` client reuse, and OAuth/JWT bearer verification on `Streamable HTTP`

---

## 1. Clean Python MCP Server (`FastMCP`)

```python
import logging
import sys
from typing import Annotated, Literal
from mcp.server.fastmcp import FastMCP
from pydantic import Field

# CRITICAL for stdio: route all logs to stderr so stdout stays pure JSON-RPC
logging.basicConfig(stream=sys.stderr, level=logging.INFO)
logger = logging.getLogger("jira-mcp")

mcp = FastMCP("enterprise-jira")


@mcp.tool()
async def search_issues(
    project_key: Annotated[str, Field(pattern=r"^[A-Z]{2,10}$", description="Jira project key, e.g. ENG")],
    status: Literal["To Do", "In Progress", "Done"] = "In Progress",
    limit: Annotated[int, Field(ge=1, le=20)] = 10,
) -> list[dict]:
    """Search Jira tickets in a project by status. Returns key, summary, and assignee."""
    logger.info("search_issues project=%s status=%s", project_key, status)
    # Call Jira REST API via shared async httpx client with timeout + retries
    return [
        {"key": f"{project_key}-104", "summary": "Fix webhook timeout", "status": status}
    ]


@mcp.resource("jira://projects/{project_key}/guidelines")
def project_guidelines(project_key: str) -> str:
    """Expose team triage guidelines as a readable MCP resource."""
    return f"Priority SLA for {project_key}: P1 must be acknowledged within 15 minutes."


if __name__ == "__main__":
    # Use transport="streamable-http" for remote containerized deployments
    mcp.run(transport="stdio")
```

---

## 2. Five Rules for Secure Enterprise MCP Servers

1. **Validate Every Argument Strictly:** Use regex patterns (`^[A-Z]{2,10}$`), `Path.resolve()` + base-dir checks (for file tools), and `le=20` result limits. Never pass raw unvalidated strings to shells or SQL!
2. **Design Task-Oriented Tools, Not 1:1 REST Mirrors:** Don't expose 90 low-level CRUD endpoints (`get_user`, `get_group`, `list_labels`, `get_issue`). Expose 5–8 high-signal workflow tools (`search_issues`, `get_issue_with_comments`, `draft_issue_comment`) tailored to what agents actually do.
3. **Authenticate Remote Servers (`Authorization: Bearer <jwt>`):** Verify the caller's token at the HTTP middleware/context layer and inject `tenant_id` & `user_roles` server-side before executing any backend API call.
4. **Never Leak Upstream Secrets in Errors:** Catch `httpx.HTTPStatusError` and strip `Authorization` headers or internal stack traces before returning error messages to the LLM.
5. **Tag Destructive Tools Clearly (`ToolAnnotations`):** Mark read-only vs. destructive tools cleanly so hosts/LangGraph know which tools require HITL confirmation.

---

## Practice Questions

### Q1. An engineer exposes a file-reader MCP tool `read_report(filename: str)` that runs `open(f"/app/reports/{filename}").read()`. Why is this vulnerable, and how do you fix it?
::: details Show Answer
**Path traversal vulnerability (`../../etc/passwd` or `../../.env`)!** Always resolve the canonical path and assert it remains inside the allowed root directory:
```python
from pathlib import Path

BASE_DIR = Path("/app/reports").resolve()
target = (BASE_DIR / filename).resolve()
if not target.is_relative_to(BASE_DIR):
    raise ValueError("Access denied: invalid report path")
```
:::

### Q2. Why is wrapping 100 raw Swagger/OpenAPI endpoints blindly into 100 MCP tools usually worse than writing 6 domain-specific MCP tools?
::: details Show Answer
100 raw tools consume 8,000+ system-prompt tokens on every single turn, confuse the LLM between overlapping endpoints, and omit enterprise business invariants (such as joining user names onto IDs and trimming 60 noisy fields). Curated, high-signal workflow tools cut token costs and raise tool-calling accuracy sharply.
:::

---

**Next:** [7.3 MCP Clients & Agent Wiring →](/roadmap/phase-07-mcp-and-enterprise-integrations/03-mcp-clients)
