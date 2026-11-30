# 11.3 Applied AI & System Design Loops

## Why an FDE Needs This

FDE system design interviews look very different from generic consumer-app loops (*"Design Instagram"*). Interviewers give realistic enterprise AI briefs: **"Design a multi-tenant RAG assistant over Confluence, Jira, and PostgreSQL for 50,000 employees with strict permissions and audit logs"** or **"Design an AI invoice-processing agent integrated with SAP and Slack approvals."**

---

## Core Topics Checklist

- **The 5-Part Enterprise AI Design Template:**
  1. **Clarify Requirements, Compliance & Feasibility Gate** (Does this need Classical ML, SQL, RAG, or an Agent?)
  2. **Back-of-the-Envelope Scale & Cost Sizing** (Docs, chunks, vector RAM, QPS, TPM quota)
  3. **End-to-End Architecture** (Ingestion Pipeline + Online Query/Agent Path)
  4. **Deep Dives:** Document ACL Security, Hybrid Retrieval + Reranking, HITL Checkpointing, LLM Reliability/Latency
  5. **Evaluations & Production Ops:** Offline golden evals, OpenTelemetry + Langfuse, Kill-switches & Rollbacks

---

## 1. Master Blueprint: How to Structure Any 45-Minute AI System Design Answer

| Minute | Phase | Exact Questions / Points to Drive |
| :---: | :--- | :--- |
| **0–5** | **Scope & Constraints** | Users/QPS, doc types (PDF scans vs. text?), **ACL security requirements**, latency SLA (`p95 TTFT`), data residency (Azure EU/US?) |
| **5–10** | **Data & Model Sizing** | Estimate chunk count -> `pgvector` vs. Qdrant RAM; estimate tokens/turn -> daily cost & **TPM** rate limits; verify if **Classical ML / SQL** handles sub-tasks better! |
| **10–25** | **Core Diagram** | Draw **Offline Ingestion** (OCR -> chunk -> hash-skip -> embed -> upsert + ACLs) + **Online Path** (OIDC JWT -> cache -> hybrid search + ACL pre-filter -> rerank -> cited/structured output) |
| **25–38** | **Deep Dives** | Pick 2: **Pre-filtered ACLs + scoped cache** (8.5), **RRF + Cross-Encoder** (4.6), **LangGraph HITL `interrupt()`** (6.8), **Outbox + reconciliation sweeps** (7.5) |
| **38–45** | **Evals & Day-2 Ops** | Golden evals (`Recall@5`, `Faithfulness`), Langfuse trace/cost alerts, graceful fallback / kill-switch |

---

## 2. Common Traps That Fail Senior Candidates

- **Jumping straight into "Let's deploy 4 autonomous agents and Neo4j GraphRAG!"** without checking whether simple Hybrid RAG or SQL solves it 5× faster and cheaper.
- **Forgetting Permissions Until Minute 42:** Mentioning `"Oh yeah, we'll filter permissions after retrieving Top-10"` raises immediate red flags—make **pre-filtered ACLs + tenant isolation** a Day-1 architectural pillar!
- **Ignoring Ingestion Reality:** Failing to mention scanned PDFs (OCR), zombie chunks on doc deletion, or incremental SHA-256 hash skipping.

---

## Practice Questions

### Q1. Interviewer Prompt: *"Design a customer-support copilot that answers internal agents' policy questions and can issue account credits up to `$500`."* Name the 4 non-negotiable architectural pillars you state in the first 3 minutes.
::: details Show Answer
1. **Grounded Policy RAG** (Hybrid BM25 + dense vector + reranking + clickable citations + abstention on gaps).
2. **Identity & ACL Enforcement** (Entra/Okta OIDC JWT verifying agent identity + server-side `customer_id`/`tenant_id` binding).
3. **Tiered Risk & HITL Gate** (Read policy/order tools auto-run; credits `<= $50` may follow strict deterministic rules while credits `> $50` pause at a **LangGraph `interrupt()`** for supervisor approval + idempotency key).
4. **Offline + Online Evals & Telemetry** (`Recall@5` + Faithfulness golden suite before deploy; Langfuse trace + audit log of who approved every credit).
:::

---

**Next:** [11.4 Client Discovery Role-Play & Behavioral Loops →](/roadmap/phase-11-portfolio-and-interviews/04-fde-client-simulation-and-behavioral)
