# Phase 6 — AI Agents & Agentic Workflows

::: info Status: Coming Soon
Detailed LangGraph patterns, tool-calling reliability guides, and human-in-the-loop labs are coming soon.
:::

**Goal:** Build stateful AI systems that plan, call tools reliably, recover from failures, and pause for human approval on sensitive actions.

## Planned Modules

- **6.1 Agent Fundamentals:** Chatbot vs. agent, agent loop, planning, tool usage, state, memory, autonomy limits.
- **6.2 Tool Calling:** Function schemas, descriptions, tool selection, validation, permissions & error handling.
- **6.3 Agent Design Patterns:** Router, Planner-Executor, Supervisor, Reflection, ReAct, parallel/conditional/retry workflows.
- **6.4 LangGraph:** Nodes, edges, state schemas, conditional routing, cycles, checkpointing, persistence, interrupts & resuming.
- **6.5 Agent Memory:** Short-term vs. long-term memory, state persistence & retrieval limits.
- **6.6 Multi-Agent Systems:** Supervisor/worker/router agents, delegation, communication & failure modes.
- **6.7 Agent Frameworks:** **LangGraph** (primary), OpenAI Agents SDK, LangChain & LlamaIndex concepts.
- **6.8 Human-in-the-Loop (HITL):** Approval workflows, interrupts before sensitive actions, escalation & audit trails.
- **6.9 Agent Reliability:** Tool failures, retry policies, timeouts, max-step guards, fallbacks, agent evaluation.

## Phase 6 Checkpoint Project

> **Build a Stateful LangGraph Agent** that reads a task, searches knowledge, invokes external tools, handles errors gracefully, and pauses for human approval before executing high-risk actions.
