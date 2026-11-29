# Phase 3 — Classical ML & LLM Engineering Foundations

**Goal:** Know **when to use Classical ML vs. an LLM**, and learn how to build reliable applications using Large Language Models with structured outputs and disciplined context engineering.

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **3.1** | **Classical ML & Evaluation** (Linear/Logistic Regression, XGBoost, Precision/Recall/F1/ROC-AUC, ML vs. LLM) | **Live** | [Open 3.1 →](/roadmap/phase-03-ml-and-llm-engineering/01-classical-ml-and-evaluation) |
| **3.2** | **AI & LLM Basics** (AI vs. ML vs. DL, Transformers conceptually, tokens, context windows, temperature/top-p, hallucinations, latency, cost) | **Live** | [Open 3.2 →](/roadmap/phase-03-ml-and-llm-engineering/02-ai-and-llm-basics) |
| **3.3** | **LLM API Usage** (Chat/completion APIs, system/user roles, streaming, structured outputs, rate limits, cost control) | **Live** | [Open 3.3 →](/roadmap/phase-03-ml-and-llm-engineering/03-llm-api-usage) |
| **3.4** | **Prompt Engineering** (zero/few-shot, templates, context injection, output formatting, versioning & testing) | **Live** | [Open 3.4 →](/roadmap/phase-03-ml-and-llm-engineering/04-prompt-engineering) |
| **3.5** | **Structured Outputs** (JSON schemas, Pydantic validation, handling invalid model outputs, extraction) | **Live** | [Open 3.5 →](/roadmap/phase-03-ml-and-llm-engineering/05-structured-outputs) |
| **3.6** | **Context Engineering** (context window budgets, relevant context selection, compression, avoiding context contamination) | **Live** | [Open 3.6 →](/roadmap/phase-03-ml-and-llm-engineering/06-context-engineering) |
| **3.7** | **LLM Application Design** (chat state, memory concepts, streaming chat APIs) | **Live** | [Open 3.7 →](/roadmap/phase-03-ml-and-llm-engineering/07-llm-application-design) |

---

## Phase 3 Checkpoint Project

> **Build a streaming LLM chatbot** that accepts user questions, streams responses, returns validated Pydantic structured output (e.g., extracted entities + confidence/routing tags), and maintains conversation history—paired with a Classical ML baseline comparison where appropriate.
