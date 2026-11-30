# 7.1 Model Context Protocol (MCP) Architecture

## Why an FDE Needs This

Before **MCP (Model Context Protocol)**, connecting 4 AI apps (`Claude`, `VS Code`, your internal `LangGraph` agent, an executive Slack bot) to 5 enterprise systems (`Jira`, `Postgres`, `Slack`, `SharePoint`, `SAP`) meant writing `4 × 5 = 20` custom glue integrations. MCP standardizes that **`M × N`** mess into an open **`M + N`** protocol—build one clean Python MCP server per enterprise system, and every compliant AI host/agent can connect immediately.

---

## Core Topics Checklist

- **Architecture Roles:** **Host** (user-facing app / agent runtime) -> **MCP Client** (`1:1` protocol session) -> **MCP Server** (exposes tools/resources cleanly)
- **Wire Protocol & Transports:** JSON-RPC 2.0 over **`stdio`** (local IDE / desktop subprocesses) vs. **`Streamable HTTP`** (remote microservice deployments in Azure/cloud)
- **Three Server Primitives:**
  - **Tools** *(Model-controlled actions)*: `search_jira_issues`, `create_ticket`
  - **Resources** *(App/User-controlled read-only data)*: `jira://PROJ-104`, `pg://schema/tenants`
  - **Prompts** *(Reusable templated workflows)*: `/incident-postmortem`

---

## 1. Host, Client, Server & Transport Architecture

```mermaid
flowchart LR
    subgraph Host["AI Host / LangGraph Service"]
        C1["MCP Client 1"]
        C2["MCP Client 2"]
    end

    C1 <-- "stdio (Local Subprocess)" --> S1["Git / Local DB MCP Server"]
    C2 <-- "Streamable HTTP + OAuth/JWT" --> S2["Remote Jira & CRM MCP Server\n(Azure Container Apps)"]
```

| Transport | How It Runs | Auth Model | Best Enterprise Fit |
| :--- | :--- | :--- | :--- |
| **`stdio`** | Host spawns server locally; JSON-RPC travels over `stdin`/`stdout` | Local OS user / `.env` env vars | Developer tools, IDE copilots, local sandbox tests |
| **`Streamable HTTP`** | Standalone FastAPI/ASGI web server (`POST/GET /mcp`, optional SSE streaming) | **OAuth 2.1 / Bearer JWT** | Shared remote enterprise servers deployed inside your Azure VNet / cloud |

---

## 2. Tools vs. Resources vs. Prompts

- **Expose as a `Tool`** when the LLM should *actively decide* when to invoke an operation with dynamic search/write arguments (`query_orders`, `send_approval`).
- **Expose as a `Resource`** when context is identified by a deterministic URI (`config://tenant/acme` or `db://table/invoices/schema`) for the host application or user to attach directly before prompting.
- **Expose as a `Prompt`** when standardizing recurring team workflows (incident triage checklist, weekly release digest).

---

## Practice Questions

### Q1. An engineer runs an MCP server over `stdio` transport and leaves `print("Connected to Jira!")` inside `main.py` for debugging. The MCP host immediately crashes with `JSONDecodeError`. Why?
::: details Show Answer
Over `stdio`, **`stdout` is exclusively reserved for newline-delimited JSON-RPC protocol messages**. Any plain text printed via `print()` corrupts the JSON stream! Always configure Python `logging` to write strictly to **`sys.stderr`** (or a log file) on `stdio` servers.
:::

### Q2. Why does enterprise FDE deployment usually move remote MCP servers onto **`Streamable HTTP`** instead of shipping local `stdio` Python subprocesses to every employee's laptop?
::: details Show Answer
Shipping `stdio` servers to employee laptops requires distributing database credentials, API keys, and Python environments onto untrusted endpoints. Hosting the MCP server centrally over **`Streamable HTTP` inside a private Azure VNet** keeps secrets on the server, enforces centralized OAuth/RBAC checks, and logs every tool call in one audit stream.
:::

---

**Next:** [7.2 Building MCP Servers in Python →](/roadmap/phase-07-mcp-and-enterprise-integrations/02-building-mcp-servers)
