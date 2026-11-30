# 10.5 Client Communication & Executive Storytelling

## Why an FDE Needs This

An engineer who talks about `HNSW ef_search`, `cross-encoder logits`, and `Pydantic field_validators` in front of a COO loses the room in 90 seconds. An FDE who tells a CFO *"Vector search only"* without backing up real security/latency constraints loses the Principal Engineer sitting beside them! **Translating fluently between Executive Business Outcomes and Deep Technical Reality** is an FDE's superpower.

---

## Core Topics Checklist

- **Audience Calibration:** Framing outcomes differently for **Executives (ROI, Risk, Timeline)** vs. **Engineers (Contracts, Latency, Security, Maintainability)**
- **The Pyramid Principle (BLUF):** Bottom Line Up Front—lead with the recommendation + impact in 2 sentences, *then* share supporting evidence
- **Managing Expectations Under Uncertainty:** Explaining probabilistic AI behavior, confidence thresholds, and why 85% -> 99% takes targeted eval iteration
- **Handling Bad News Early:** Surfacing blockers, data issues, or scope impacts immediately with **2 concrete options** (never silence until Friday!)

---

## 1. Translating One Engineering Fact for Two Audiences

| Technical Fact | How to Tell **Client Engineering** | How to Tell **VP / Executive Sponsor** |
| :--- | :--- | :--- |
| Switching from naive PDF dump to `Docling` + Hybrid RRF + `pgvector` ACLs | *"We parse tables via Layout Markdown, enforce Entra group pre-filtering in `pgvector`, and fuse BM25 + dense scores with RRF."* | *"Adding table recovery and search ranking lifted verified answer accuracy from 64% to 91% while guaranteeing strict department data isolation."* |
| Adding LangGraph `interrupt()` HITL before ERP writes | *"Mutating SAP tools hit an `interrupt()` checkpoint in Postgres until an authorized manager approves."* | *"Operators save 10 minutes per invoice on automated prep, while finance retains final 1-click sign-off on payments over `$500`."* |

---

## 2. How to Deliver Bad News Like a Senior FDE

When a critical dependency slips or eval accuracy comes back at 68% instead of 85%:
1. **State the fact clearly, zero spin:** *"On the scanned German PDFs batch, baseline OCR accuracy came back at 68% due to handwritten stamps."*
2. **Explain exact impact:** *"Auto-posting unverified amounts would create ~12% ERP errors."*
3. **Present 2 concrete paths forward with trade-offs:**
   - **Option A:** Enable Azure Document Intelligence Layout + HITL routing for fields `< 0.85` confidence (+3 days engineering, launches safely on time for digital PDFs while flagging scans).
   - **Option B:** Scope v1 launch strictly to digital invoices (94% accuracy today) and add handwritten OCR in v2.

---

## Practice Questions

### Q1. A client VP asks in a weekly sync: *"Why can't the AI just be 100% accurate on every legal contract on Day 1 like deterministic SQL software?"* How do you explain this without losing confidence?
::: details Show Answer
Explain concisely using the **probabilistic vs. deterministic** distinction + concrete safeguards: *"Unlike exact database lookups, LLMs interpret ambiguous language probabilistically—so no GenAI system hits 100% blind. Instead, we guarantee **zero silent guesses** by enforcing inline source citations, strict abstention when evidence is unclear, deterministic math/schema verification, and 1-click human review on edge cases."*
:::

### Q2. What is the **BLUF (Bottom Line Up Front)** rule in Slack updates and executive emails?
::: details Show Answer
Put the **status (`On Track / At Risk`), decision needed, and headline metric in the first 2 lines**—never bury *"We are blocked waiting on Postgres credentials"* at paragraph 4 after describing 3 paragraphs of debugging steps!
:::

---

**Next:** [10.6 POCs, UAT, ROI & Delivery Execution →](/roadmap/phase-10-fde-consulting-and-delivery/06-pocs-uat-roi-and-delivery)
