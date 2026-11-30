# 11.1 Building an Undeniable FDE Portfolio

## Why an FDE Needs This

Hundreds of GitHub profiles show the exact same 50-line LangChain PDF wrapper calling `st.chat_input()` locally. Hiring managers and FDE leads reject toy wrappers in 10 seconds because they show **zero backend discipline, zero security, zero tests, and zero evaluations**. Building **3 production-shaped systems** with crisp engineering documentation proves you can deploy safely on Day 1 at a real client.

---

## Core Topics Checklist

- **Three Flagship Portfolio Pillars:**
  1. **Enterprise RAG Assistant:** Hybrid search (BM25 + dense vector), pre-filtered ACL security, verifiable citations, and automated RAGAS / retrieval evaluations
  2. **Enterprise Integration Agent:** Stateful LangGraph workflow connected via Python **MCP servers** with Pydantic tool validation and **Human-in-the-Loop** approval interrupts
  3. **Production-Deployed AI Service:** Containerized FastAPI + PostgreSQL deployed to **Azure** (or AWS/GCP) with Terraform / CI/CD, OpenTelemetry metrics, and Langfuse tracing
- **The 10-Point Project README Bar:** Turning code repos into compelling 3-minute engineering case studies

---

## 1. The 10-Point FDE README Checklist

Before sharing any GitHub repo with recruiters or attaching it to a resume, audit all 10 items:

1. **Concrete Enterprise Problem Statement** (not *"AI Chatbot"*—who uses it, what pain, what KPI?)
2. **Clean Architecture & Data-Flow Diagram** (Mermaid or Excalidraw showing auth, storage, queues, & boundaries)
3. **Architecture Trade-Offs Table** (*Why `pgvector` instead of Neo4j? Why Hybrid RRF? Why LangGraph?*)
4. **One-Command Local Setup** (`docker compose up` + `.env.example` + clear seed script)
5. **Typed OpenAPI / FastAPI Docs** (auto-generated `/docs` screenshot + example `curl` calls)
6. **Automated `pytest` Suite** (unit + FastAPI `TestClient` + mocked LLM/API contract tests passing in CI)
7. **Security & Governance Notes** (AuthN/AuthZ, ACL enforcement, PII masking, HITL risk boundaries)
8. **Measured Evaluation Numbers** (`Recall@5 = 0.91`, `Faithfulness = 0.94`, `p95 TTFT = 480ms`, estimated cost/query)
9. **90-Second Demo GIF / Video Link** (show the live UI + citations + HITL approval + Langfuse trace)
10. **Honest Known Limitations & Next Improvements** (signals senior engineering maturity immediately!)

---

## Practice Questions

### Q1. Why do **measured evaluation numbers (`Recall@5`, `Faithfulness`, `p95` latency)** on a GitHub README make FDE resumes stand out immediately?
::: details Show Answer
Anyone can screenshot one cherry-picked ChatGPT-style answer. Publishing a real evaluation harness (`tests/eval_golden.json`), baseline vs. improved retrieval metrics (e.g., *"Adding BM25 + Cross-Encoder Reranking lifted Recall@5 from `0.68 -> 0.91`"*), and latency/cost measurements proves you build production systems scientifically.
:::

### Q2. Why include *"Known Limitations & Future Work"* at the bottom of your project README instead of hiding gaps?
::: details Show Answer
Interviewers immediately probe edge cases (*"What happens on scanned tables? What if an OAuth token expires mid-sync?"*). Calling out real boundaries upfront turns potential critique into proof that you actively threat-modeled the system like a staff engineer.
:::

---

**Next:** [11.2 Engineering Loops (Coding, SQL & Live Debugging) →](/roadmap/phase-11-portfolio-and-interviews/02-coding-sql-and-debugging-rounds)
