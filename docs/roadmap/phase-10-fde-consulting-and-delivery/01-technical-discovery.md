# 10.1 Technical Discovery & Workflow Mapping

## Why an FDE Needs This

Forward Deployed Engineers don't get neat Jira tickets on Day 1—a client VP says *"We want an AI copilot to speed up our operations team by 50%."* If you start coding immediately, you will build the wrong tool for the wrong users on top of data you can't actually access. **Technical discovery** uncovers the real bottleneck, actual data reality, and political/security blockers in Week 1.

---

## Core Topics Checklist

- **Discovery Call Framework:** Separating symptoms from root bottlenecks before proposing AI
- **Dual-Level Interviews:** **Executive Sponsors** (ROI, KPIs, budget, risk tolerance) vs. **Frontline Operators** (actual spreadsheets, copy-paste workarounds, tribal rules)
- **Workflow Mapping:** Tracing *As-Is* steps end-to-end with exact time/cost per step
- **Early Blocker Audit:** Data residency, Entra ID/Okta access, firewall approvals, InfoSec lead times, and dirty/missing records

---

## 1. Ten High-Signal Discovery Questions Every FDE Asks

| Category | Exact Question to Ask | What It Reveals Early |
| :--- | :--- | :--- |
| **Workflow** | *"Can you screen-share the last 3 real cases you handled from start to finish?"* | Uncovers real edge cases & Slack/Excel hacks omitted from SOP slides |
| **Pain & Volume** | *"How many times/week does this happen, and which exact step takes the longest?"* | Confirms ROI math and ensures you automate the true bottleneck |
| **Decision Rules** | *"When does an operator escalate or reject a case instead of approving?"* | Exposes hidden business rules needed for HITL & eval rubrics |
| **Data Reality** | *"Where do source docs live today, and who is allowed to see each folder?"* | Surfaces SharePoint/SAP connectors + strict ACL requirements |
| **Accuracy vs. Speed** | *"What happens if the AI gets 1 in 20 cases subtly wrong?"* | Determines Risk Tier (Auto vs. Draft vs. Mandatory HITL approval) |
| **Deployment & Security** | *"What cloud, IdP, and InfoSec reviews are required before pilot users log in?"* | Prevents 4-week deployment surprises on Azure VNet / Legal ZDR |

---

## 2. Map the "As-Is" Workflow Before Designing "To-Be" AI

```mermaid
flowchart LR
    T["1. Email + PDF Arrives"] --> M1["2. Rep Reads 8-Page PDF\n(6 min)"]
    M1 --> M2["3. Copies Data Into SAP\n(4 min, typo-prone)"]
    M2 --> M3["4. Looks Up Rate Card\nin Excel (3 min)"]
    M3 --> Done["5. Manager Approves\n(13 min total / case)"]
```

Only after timing each box do you see that AI shouldn't replace the Manager (`Step 5`)—it should **extract PDF -> validate against rate card -> pre-fill SAP draft (`Steps 2–4`)** and leave 1-click sign-off with the human!

---

## Practice Questions

### Q1. During discovery, an operations VP tells you operators spend 20 minutes per ticket searching Confluence, so you design a RAG bot—yet when you shadow two operators, they find Confluence policies in 20 seconds and actually spend 18 minutes copying fields across three broken legacy forms. What saved this project?
::: details Show Answer
**Shadowing frontline operators on real live cases** instead of relying solely on executive assumptions! Watching actual screen workflows exposed the true bottleneck (cross-system integration & form automation via APIs/MCP) before wasting weeks building an unnecessary search bot.
:::

### Q2. Why ask about **InfoSec, Entra ID/Okta app registration, and data residency** in the *very first* discovery week?
::: details Show Answer
Corporate IAM app registrations, VPC/Private-Link provisioning, and InfoSec/Legal vendor reviews routinely take **2–6 weeks** in large enterprises—longer than building the POC code itself! Raising security prerequisites in Week 1 lets compliance run in parallel with engineering.
:::

---

**Next:** [10.2 Problem Definition & AI Feasibility →](/roadmap/phase-10-fde-consulting-and-delivery/02-problem-definition-and-feasibility)
