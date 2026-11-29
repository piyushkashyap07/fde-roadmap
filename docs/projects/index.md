# Flagship FDE Capstone Projects (3 Production Builds)

::: info Status: Coming Soon
The architecture specs below are finalized. Full original source code repositories, tests, and Azure deployment walkthroughs for these 3 flagship projects are coming soon.
:::

Big Tech Forward Deployed Engineer teams (**Palantir, OpenAI, Anthropic, Scale AI, Databricks**) do **not** want 10 shallow tutorial clones. They want **depth over volume**: **3 original, end-to-end systems** that solve messy enterprise problems under real constraints—latency, dirty schemas, document-level permissions, evaluations, and ROI.

Instead of duplicating generic YouTube demos, this roadmap focuses on **3 original capstone projects** (with full original code, tests, architecture diagrams, and customization challenges):

---

## The 3 Flagship Projects

### Project 1 — Operational Data & Anomaly Pipeline *(Palantir / Data FDE Archetype)*
**Covers:** Phases 1, 2 & 3.1 (Python, FastAPI, PostgreSQL, Redis, ETL, Classical ML)

* **Real-World Problem:** An enterprise logistics/ops team receives messy, inconsistent feeds from legacy CSV exports, webhooks, and SQL tables—with schema drift, duplicate records, and delayed failure alerts.
* **What You Build:**
  - Fault-tolerant Python/FastAPI ingestion pipeline with **Pydantic schema validation**, idempotent upserts into **PostgreSQL**, and **Redis** caching/deduplication.
  - A clean relational **entity/ontology model** (`orders`, `shipments`, `facilities`, `incidents`) with closed-loop action endpoints.
  - **XGBoost / Logistic Regression anomaly scorer** (evaluating Precision, Recall, and ROC-AUC—proving you know when *not* to waste money on an LLM).
* **Repo Status:** Coming Soon *(Original codebase + `pytest` suite + Azure deployment guide)*

---

### Project 2 — Permission-Aware Enterprise RAG Engine *(OpenAI / Anthropic FDE Archetype)*
**Covers:** Phases 3, 4, 5 & 8 (LLMs, Multimodal Parsing, Hybrid RAG, RBAC Security, Evals)

* **Real-World Problem:** A company has thousands of internal PDFs containing tables, policies, and sensitive PII across HR, Finance, and Engineering—and cannot risk an AI chatbot leaking restricted documents to unauthorized employees.
* **What You Build:**
  - Layout-aware document ingestion pipeline (`chunking + metadata + tables`) into **PostgreSQL + `pgvector`**.
  - **Hybrid Search** (BM25 keyword + vector semantic search + reranking) with verifiable inline citations.
  - **Document-Level RBAC / ACL Filtering** enforced at retrieval time before any context reaches the LLM, plus **PII redaction**.
  - **Automated Evaluation Harness** measuring retrieval recall, faithfulness, and hallucination rate before/after tuning.
* **Repo Status:** Coming Soon *(Original codebase + eval dataset + Azure AI Foundry / OpenAI setup)*

---

### Project 3 — HITL Ops Triage Agent with Custom MCP Server *(Scale / Applied AI FDE Archetype)*
**Covers:** Phases 6, 7, 9 & 10 (LangGraph, MCP, Azure/Cloud, LLMOps, BRD/SDD/ROI)

* **Real-World Problem:** Support and engineering teams waste hours triaging incoming incidents across Slack/Teams, Jira, and internal runbooks—while leadership refuses fully autonomous bots that can close tickets or trigger rollbacks without human sign-off.
* **What You Build:**
  - Custom **Python MCP Server** exposing scoped, validated enterprise tools (ticketing, runbook lookup, alert posting).
  - **LangGraph stateful agent** with retry policies, max-step guards, and **Human-in-the-Loop (HITL) interrupts** requiring approval before sensitive write actions.
  - **Dockerized Azure Container Apps** deployment with **OpenTelemetry / Langfuse tracing** (latency + token cost) and full **BRD, SDD, "What Broke" Post-Mortem, and ROI Case Study**.
* **Repo Status:** Coming Soon *(Original codebase + Terraform/Docker + BRD/SDD/ROI templates)*

---

## How to Present Each Project in Interviews (Case-Study Format)

When putting these on your resume or talking through them with Big Tech FDE interviewers, follow this 4-part structure:

1. **Context & Constraints:** State the enterprise rules (e.g., *strict RBAC, noisy CSV schemas, latency/cost budget*).
2. **Scoping & Trade-offs:** Explain why you picked the simpler, reliable choice (e.g., *XGBoost over LLM for tabular scoring; `pgvector` inside Postgres over adding a separate vector DB*).
3. **"What Broke" Post-Mortem:** Document one real failure mode you hit and fixed (schema breaks, chunking failures on tables, permission leaks, tool timeouts).
4. **Live Proof:** Clean architecture diagram, automated test/eval numbers, and reproducible setup instructions.
