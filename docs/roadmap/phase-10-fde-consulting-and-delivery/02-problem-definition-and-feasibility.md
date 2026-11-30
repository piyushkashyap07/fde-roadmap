# 10.2 Problem Definition & AI Feasibility

## Why an FDE Needs This

Not every enterprise bottleneck should be solved with an LLM! Clients respect an FDE far more when you say *"A SQL query + regex solves 80% of this for free, and let's use an LLM strictly for the unstructured 20%"* than when you force fragile GenAI onto deterministic math or dirty missing data.

---

## Core Topics Checklist

- **Root-Cause Definition:** Writing sharp problem statements + measurable target **KPIs** (handle time, error rate, CSAT, deflection rate)
- **Functional vs. Non-Functional Requirements (NFRs):** Latency (`p95 < 2s`), throughput, uptime SLA, data residency, auditability, RBAC
- **AI Feasibility Gate:** Deterministic Code/SQL vs. **Classical ML** vs. **LLM / RAG / Agent**
- **Data Readiness Check:** Checking ground truth availability, OCR legibility, permission metadata, and missing labels *before* promising targets

---

## 1. The AI Feasibility Decision Gate

```mermaid
flowchart TD
    Prob["Defined Client Problem"] --> Det{"Deterministic rules\nor SQL joins?"}
    Det -- Yes --> Code["Build Regular Code / SQL\n(Fastest, 100% deterministic)"]
    Det -- No --> Tab{"Structured tabular scoring\nwith historical labels?"}
    Tab -- Yes --> ML["Classical ML (XGBoost / LogReg)\n(Sub-20ms, cheap, calibrated)"]
    Tab -- No --> Data{"Source data accessible,\nclean & evaluable?"}
    Data -- No --> FixData["Scope Data Cleanup / OCR First!"]
    Data -- Yes --> LLM["RAG / Structured Extract / Agent"]
```

---

## 2. Writing Testable Requirements & KPIs

Replace vague goals (*"Make support smarter"*) with concrete measurable targets:

| Weak Statement | FDE-Ready Measurable Spec |
| :--- | :--- |
| *"Answer employee IT questions accurately."* | **KPI:** `>= 85%` groundedness & `>= 90%` Recall@5 across a 100-question golden IT benchmark; `<= 2%` false citation rate. |
| *"Process invoices fast."* | **NFR:** Process 500 PDFs/hour, `p95` extraction `< 4s/page`, math check validation `100%`, fields `< 0.85` confidence routed to HITL. |
| *"Keep company data secure."* | **NFR:** Azure EU residency (`swedencentral`), Entra ID JWT + SharePoint ACL pre-filtering enforced at DB layer, zero third-party LLM training. |

---

## Practice Questions

### Q1. A logistics client asks you to use GPT-4o to calculate daily warehouse truck routes from 400 delivery coordinates and time windows. What should you advise?
::: details Show Answer
**Do not use an LLM!** Vehicle routing and shortest-path scheduling is a deterministic combinatorial optimization problem—LLMs hallucinate arithmetic and route distances. Use **OR-Tools / linear optimization solvers** for routing, optionally paired with a thin LLM interface only if dispatchers want natural-language summaries or schedule exceptions explained.
:::

### Q2. During feasibility checks for a RAG support bot, you discover 35% of legacy resolution notes are undocumented Slack DMs never saved into Jira. How do you handle this?
::: details Show Answer
Flag the **data coverage gap** explicitly during Problem Definition: an AI system cannot retrieve tribal knowledge that was never written down. Scope v1 strictly around documented KB/Jira tickets (setting realistic deflection targets) and add a feedback capture flow so closed tickets generate structured KB drafts over time.
:::

---

**Next:** [10.3 Solution Scoping & Client Architecture →](/roadmap/phase-10-fde-consulting-and-delivery/03-solution-scoping-and-architecture)
