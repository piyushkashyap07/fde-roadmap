# 10.4 Business & Technical Docs (`BRD`, `SDD`, `TDD`, `SOW`)

## Why an FDE Needs This

At top AI companies and consulting engagements, **you are often both the architect writing the technical spec and the partner helping business teams formalize scope**. Knowing the exact purpose and crisp template of a **BRD**, **SDD**, **TDD**, and **SOW** lets you move smoothly from executive boardrooms to engineering PR reviews.

---

## Core Topics Checklist

- **BRD (Business Requirements Document):** *Why & What for Business* — problem, target KPIs, user personas, workflows, compliance rules
- **SDD (System Design Document):** *High-Level Architecture* — component diagram, data flows, RAG/Agent/MCP boundaries, security/IAM, cloud sizing & SLAs
- **TDD (Technical Design Document):** *Implementation Blueprint for Engineers* — FastAPI routes, SQL/pgvector schemas, Pydantic contracts, error handling, eval metrics
- **SOW (Statement of Work):** *Commercial & Legal Contract* — deliverables, milestones, acceptance criteria, client responsibilities, out-of-scope exclusions

---

## 1. Quick Comparison: Who Reads What?

| Document | Primary Audience | Core Question Answered | Key Sections |
| :--- | :--- | :--- | :--- |
| **BRD** | Business Sponsor, PM, Ops Lead | *"What business problem are we solving and how do we measure success?"* | Executive summary, As-Is vs. To-Be flow, Business Requirements (`FR-1..N`), KPIs, Compliance constraints |
| **SDD** | Solutions Architect, CISO, Cloud Team | *"How do components, identity, data, and cloud infra fit safely?"* | Architecture & trust-boundary diagrams, storage/model choices, Azure/Cloud infra, IAM/ACL design, failure modes |
| **TDD** | Backend / AI / QA Engineers | *"What exact tables, APIs, schemas, prompts, and tests are we building?"* | Postgres DDL, FastAPI endpoints + Pydantic schemas, chunking/retrieval config, CI/eval suite, migration plan |
| **SOW** | Procurement, Legal, Delivery Lead | *"What are we committed to deliver, by when, for what price, and what marks Done?"* | Scope, Milestone schedule, Explicit Out-of-Scope, **UAT Acceptance Criteria**, Client Dependencies |

---

## 2. Lean Template Structure (Don't Write 50-Page Novels!)

Great FDE docs are **2–6 crisp pages** with clear tables and diagrams—not bloated filler:

- **Every Requirement Gets an ID (`FR-01`, `NFR-01`)** so you can trace Business Requirement -> Architecture Component -> `pytest` / Evaluation test case!
- **Include "Alternatives Considered & Rejected" inside SDD/TDD:** Documenting *why* you chose `pgvector` over Neo4j (or `XGBoost` over GPT-4o) prevents clients from re-litigating settled decisions 3 months later.
- **Make Acceptance Criteria Binary in SOWs:** Never sign *"System works accurately."* Sign *"Achieves >= 85% Faithfulness & >= 90% Recall@5 on the agreed 80-question golden test set with 0 unauthorized ACL leaks."*

---

## Practice Questions

### Q1. An SOW promises *"Build an enterprise HR chatbot with high accuracy and fast response times."* When Pilot ends, the client disputes sign-off claiming it wasn't "fast enough." What clause was missing?
::: details Show Answer
**Quantitative, testable NFRs & UAT Acceptance Criteria**—for example: *"`p95` time-to-first-token `< 1.5s` under 20 concurrent users, `>= 85%` Recall@5 across the signed-off 80-question evaluation benchmark, and `100%` pass rate on the 10-case ACL permission isolation test suite."*
:::

### Q2. Why include an **"Architecture Trade-Offs & Rejected Alternatives"** table inside an SDD?
::: details Show Answer
Enterprise teams have staff turnover and multiple architects. Writing down *why* GraphRAG or fine-tuning was rejected in favor of Hybrid Search + Reranking preserves institutional memory and builds technical credibility during CISO/VP reviews.
:::

---

**Next:** [10.5 Client Communication & Storytelling →](/roadmap/phase-10-fde-consulting-and-delivery/05-client-communication)
