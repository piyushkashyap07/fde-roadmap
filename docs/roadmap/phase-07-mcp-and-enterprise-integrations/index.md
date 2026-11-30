# Phase 7 — MCP & Enterprise Integrations

**Goal:** Connect AI systems reliably to the tools and legacy systems companies already run in production.

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **7.1** | **Model Context Protocol (MCP) Architecture** (Host/Client/Server, `stdio` vs. `Streamable HTTP`, Tools/Resources/Prompts) | **Live** | [Open 7.1 →](/roadmap/phase-07-mcp-and-enterprise-integrations/01-mcp-architecture) |
| **7.2** | **Building MCP Servers in Python** (`FastMCP`, Pydantic input guards, path traversal prevention, `stderr` logging, JWT auth) | **Live** | [Open 7.2 →](/roadmap/phase-07-mcp-and-enterprise-integrations/02-building-mcp-servers) |
| **7.3** | **MCP Clients & Agent Wiring** (`ClientSession`, dynamic discovery, RBAC tool filtering, tool-poisoning defense, MCP Inspector) | **Live** | [Open 7.3 →](/roadmap/phase-07-mcp-and-enterprise-integrations/03-mcp-clients) |
| **7.4** | **Enterprise Integrations Playbook** (Slack, MS Teams, Jira/Linear, Salesforce, SAP/ERP adapters, Azure Blob SAS URLs) | **Live** | [Open 7.4 →](/roadmap/phase-07-mcp-and-enterprise-integrations/04-enterprise-integrations) |
| **7.5** | **Integration Engineering** (webhook + reconciliation sweeps, Transactional Outbox, DLQs, `respx` contract tests) | **Live** | [Open 7.5 →](/roadmap/phase-07-mcp-and-enterprise-integrations/05-integration-engineering) |

---

## Phase 7 Checkpoint Project

> **Build an Enterprise Integration Agent** connected to a task-management system (Jira/Linear) and messaging platform (Teams/Slack) via custom Python MCP servers.
