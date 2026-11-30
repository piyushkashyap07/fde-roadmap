# 10.6 Rapid POCs, UAT, ROI & Delivery Execution

## Why an FDE Needs This

Lots of teams build slick Week-1 prototypes that never survive **User Acceptance Testing (UAT)** or prove real financial **ROI**. Mastering how to run a time-boxed **2-week POC**, structure crisp **demos**, graduate users safely through **UAT**, quantify **ROI**, and execute sprints cleanly turns pilots into multi-year enterprise contracts.

---

## Core Topics Checklist

- **2-Week Rapid POC Playbook:** Real client data slice + 1 end-to-end happy path + eval scorecard (avoid throwaway mocks!)
- **Bulletproof Client Demos:** Story-driven workflow demo (Problem -> Live System -> Citation/HITL -> Measured Metrics), fallback recording in case Wi-Fi/API blips!
- **UAT (User Acceptance Testing):** Recruiting 5–10 real frontline pilot users, structured feedback collection, bug triage (`P0` blocker vs. `P2` UX polish), Sign-Off checklist
- **ROI & Business Case Math:** Quantifying **(Hours Saved × Hourly Loaded Cost + Error Reduction) − (Infra + LLM Token Cost + Maintenance)**
- **Agile/Jira Delivery:** Breaking SDD/TDD into weekly demoable vertical slices

---

## 1. Enterprise AI ROI & Payback Calculation Example

Suppose an insurance operations team handles **`10,000` claims/month**, currently taking **12 minutes** of analyst review each (`$40/hr` loaded cost):

- **Baseline Monthly Labor Cost:** `10,000 × (12 / 60) hrs × $40 = $80,000 / month`
- **With AI Assist (Document Intelligence + RAG + HITL reduces review to 4 min):**
  - New Labor Cost: `10,000 × (4 / 60) hrs × $40 = $26,667 / month`
  - **Gross Monthly Time Savings:** **`$53,333 / month`** (`~1,333 hours/month` freed up!)
- **Monthly AI & Cloud Run Cost:** Azure Container Apps + Postgres + Document Intelligence + `gpt-4o-mini` tokens ≈ **`$1,400 / month`**
- **Net Monthly Value:** **`~$51,933 / month`** (**`> 35×` runtime ROI**!)

*(Always benchmark real token usage per case during Pilot so your production ROI slide uses **measured numbers**, not guesswork!)*

---

## 2. Pilot-to-Production UAT Exit Checklist

Never flip a system to 1,000 employees until all 5 UAT gates pass:
1. **Accuracy Gate:** Offline eval suite meets agreed `Recall@5` & `Faithfulness` targets.
2. **Security Gate:** Verified zero cross-tenant / ACL leak across adversarial test accounts.
3. **Reliability Gate:** `Locust` load test meets `p95` latency & `5xx < 0.5%` under expected peak concurrency.
4. **Pilot User Sign-Off:** 5–10 real frontline operators completed 50+ real tasks during UAT with thumbs-up telemetry and documented edge-case workarounds.
5. **Runbook & Handover Ready:** On-call alerts, rollback command, kill-switch flag, and client team walkthrough recorded.

---

## Practice Questions

### Q1. During UAT, 8 pilot operators love the RAG UI in Week 1, yet usage drops 70% by Week 3. When you interview them, they say *"It's annoying switching out of Jira into a separate web tab to ask one question."* What delivery lesson does this teach?
::: details Show Answer
**Meet users inside their existing workflow!** Even a high-accuracy AI assistant fails adoption if it adds context-switching friction. Embedding directly where users live (a Slack/Teams slash command or Jira sidebar webhook) drives sticky daily usage far better than a standalone portal.
:::

### Q2. Why run demos using **a real vertical slice of the client's own messy documents** during a 2-week POC instead of clean synthetic blog posts?
::: details Show Answer
Executives know synthetic demos always look good—proving citations and extraction work on **two of their actual messy PDFs** builds instant credibility, **and** forces hidden OCR, table, and auth blockers to surface in Week 1 instead of Month 2!
:::

---

**Next:** [Phase 10 Overview & Checkpoint →](/roadmap/phase-10-fde-consulting-and-delivery/) | [Phase 11 — Portfolio & Interview Loops →](/roadmap/phase-11-portfolio-and-interviews/)
