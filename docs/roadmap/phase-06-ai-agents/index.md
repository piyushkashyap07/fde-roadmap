# Phase 6 — AI Agents & Agentic Workflows

**Goal:** Build stateful AI systems that plan, call tools reliably, recover from failures, and pause for human approval on sensitive actions.

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **6.1** | **Agent Fundamentals** (workflow vs. agent, bounded agent loops, autonomy limits) | **Live** | [Open 6.1 →](/roadmap/phase-06-ai-agents/01-agent-fundamentals) |
| **6.2** | **Tool Calling** (Pydantic validation, strict schemas, least privilege & server-side `tenant_id`) | **Live** | [Open 6.2 →](/roadmap/phase-06-ai-agents/02-tool-calling) |
| **6.3** | **Agent Design Patterns** (Router, Parallel Fan-Out, ReAct, Planner–Executor, Reflection) | **Live** | [Open 6.3 →](/roadmap/phase-06-ai-agents/03-agent-design-patterns) |
| **6.4** | **LangGraph** (`StateGraph`, reducers, cycles, `PostgresSaver` checkpoints, `interrupt()` & `Command`) | **Live** | [Open 6.4 →](/roadmap/phase-06-ai-agents/04-langgraph) |
| **6.5** | **Agent Memory** (short-term thread state vs. long-term semantic/episodic memory, TTLs) | **Live** | [Open 6.5 →](/roadmap/phase-06-ai-agents/05-agent-memory) |
| **6.6** | **Multi-Agent Systems** (Supervisor/worker isolation, tool scoping, preventing ping-pong loops) | **Live** | [Open 6.6 →](/roadmap/phase-06-ai-agents/06-multi-agent-systems) |
| **6.7** | **Agent Frameworks** (raw SDKs vs. **LangGraph** vs. OpenAI Agents SDK, avoiding lock-in) | **Live** | [Open 6.7 →](/roadmap/phase-06-ai-agents/07-agent-frameworks) |
| **6.8** | **Human-in-the-Loop (HITL)** (risk tiering, async approval cards, RBAC resume, audit trails) | **Live** | [Open 6.8 →](/roadmap/phase-06-ai-agents/08-human-in-the-loop) |
| **6.9** | **Agent Reliability & Eval** (`LoopGuard`, idempotency keys, trajectory + state evals, fake sandboxes) | **Live** | [Open 6.9 →](/roadmap/phase-06-ai-agents/09-agent-reliability) |

---

## Phase 6 Checkpoint Project

> **Build a Stateful LangGraph Agent** that reads a task, searches knowledge, invokes external tools, handles errors gracefully, and pauses for human approval before executing high-risk actions.
