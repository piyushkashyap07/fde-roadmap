# 8.8 Enterprise AI Governance

## Why an FDE Needs This

Passing the technical POC is only half the battle in enterprise deployments—**CISO, Legal, Privacy, and Risk committees** hold the final sign-off before production rollout. Understanding **Risk Assessment, Data Residency, Auditability, Model/System Cards, Human Oversight, and Incident Kill-Switches** lets you clear enterprise InfoSec review in days instead of stalling for 6 months.

---

## Core Topics Checklist

- **Governance Artifacts Clients Ask For:** Architecture & Data Flow Diagram (showing zero training on customer data), AI Risk Register, Model/System Card, and PII Data Map
- **Data Residency & Network Isolation:** Keeping prompts/embeddings inside client geography (**Azure Sweden/EU/US regional deployments** + **Private Link**, zero cross-region logging fallback!)
- **Regulatory Alignment:** NIST AI Risk Management Framework (Map, Measure, Manage, Govern) & EU AI Act high-risk controls (transparency, human oversight, accuracy logging)
- **Operational Controls:** Role-based audit logs, automated drift/eval alerts, and **per-tenant / global kill-switches**

---

## 1. Enterprise Security Review Checklist (What CISOs Sign Off On)

| Governance Question | Concrete Evidence FDEs Provide |
| :--- | :--- |
| **"Does the LLM provider train on or store our prompts?"** | Dedicated **Azure OpenAI / Bedrock / Vertex** deployment inside client tenant + Zero Data Retention (ZDR) confirmation |
| **"Where does data physically stay?"** | Region-pinned resources (e.g. `swedencentral` for EU GDPR) + disable global cross-region routing if residency is strict |
| **"How do we prove who saw what?"** | Immutable audit logs storing `(user_id, tenant_id, prompt_version, retrieved_doc_ids, tool_calls, approver_id)` |
| **"How do we shut down a misbehaving feature instantly?"** | Feature flags / Redis kill-switch disabling autonomous tools or reverting to read-only mode in `< 5 seconds` without redeploying! |

---

## 2. Human Oversight & Graceful Kill-Switches

Every production AI system needs a layered fallback mode:
1. **Autonomous / Normal Mode:** Full RAG + scoped tools + HITL on high-risk actions.
2. **Degraded Safe Mode (Kill-Switch Activated):** Toggle one Redis/config flag (`AGENT_WRITES_ENABLED=false` or `AI_CHAT_ENABLED=false`) to pause mutating actions immediately during an incident while keeping standard search/ticket workflows online.

---

## Practice Questions

### Q1. A German healthcare client signs off on Azure `westeurope` residency, and an engineer turns on an Azure OpenAI "Global Standard" failover deployment for extra TPM capacity. Why does Legal halt production launch?
::: details Show Answer
**"Global Standard" endpoints can dynamically route inference traffic to GPUs outside the EU** (such as US regions) during regional capacity spikes—violating strict contractual **EU data residency** commitments! For strict residency clients, pin **Data Zone EU** or **regional** deployments exclusively and document the exact region boundary in the architecture data-flow diagram.
:::

### Q2. Why include a documented **"Known Limitations & Out-of-Scope Cases"** section inside your client AI System Card instead of promising `99.9%` accuracy everywhere?
::: details Show Answer
Clear system boundaries (*"Not designed for binding legal sign-off without attorney review; tabular financial totals routed to SQL rather than vector RAG"*) align expectations with Risk/Legal teams, justify exact HITL gates, and eliminate surprise escalations after launch.
:::

---

**Next:** [Phase 8 Overview & Checkpoint Project →](/roadmap/phase-08-security-identity-governance/) | [Phase 9 — Cloud, DevOps & Production Engineering →](/roadmap/phase-09-cloud-devops-llmops/)
