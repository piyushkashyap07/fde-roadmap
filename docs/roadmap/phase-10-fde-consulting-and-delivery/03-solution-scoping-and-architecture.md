# 10.3 Solution Scoping & Client Architecture

## Why an FDE Needs This

Scope creep kills fixed-timeline engagements: *"While we're doing Jira RAG, can you also connect Salesforce, support voice calls in 12 languages, and build a custom React admin portal by Friday?"* Crisp **Solution Scoping** (explicit In-Scope vs. Out-of-Scope, Assumptions, Dependencies, and Risks) paired with clean **Architecture & Security Diagrams** aligns engineering and client stakeholders before writing code.

---

## Core Topics Checklist

- **Scope Discipline:** Explicit **In-Scope (Phase 1 POC -> Pilot)** vs. **Explicitly Out-of-Scope (v2 Backlog)**
- **RAID Hygiene:** Capturing **Assumptions** (e.g., *"Client provides Entra App ID by Day 5"*), **Dependencies**, **Issues**, and **Risks + Mitigations**
- **Client-Ready Architecture Package:** Context/System HLD diagram, Data-Flow & Network Security diagram (showing VNet/PII boundaries), Integration interface contracts, and Fallbacks

---

## 1. The Scoping Fence: In-Scope vs. Out-of-Scope

| Dimension | Pilot Scope *(Weeks 1–4)* | Explicitly Deferred *(Phase 2 / Post-Pilot)* |
| :--- | :--- | :--- |
| **Data Sources** | SharePoint HR & IT Policies (Digital PDFs + DOCX) | Legacy scanned archives, Confluence, live SAP writes |
| **Auth & Permissions** | Microsoft Entra ID SSO + Group ACL pre-filtering | Fine-grained per-row external CRM custom objects |
| **Human Workflow** | Read-only RAG + cited answers + thumbs-down feedback | Autonomous email/ticket creation without HITL |
| **Evaluation Gate** | 60-case golden test set (`>= 85%` grounded accuracy) | Multi-language translation benchmark |

---

## 2. Client Dependency & Risk Table (Always Put Dates!)

If a deployment slips because the client's IT team took 3 weeks to issue an Azure OpenAI quota or SharePoint service principal, **written Assumptions & Dependencies** protect project timelines cleanly:

| Dependency / Risk | Owner | Needed By | Mitigation if Delayed |
| :--- | :--- | :--- | :--- |
| Azure OpenAI `gpt-4o` quota (`80k` TPM) | Client Cloud Infra | Week 1, Day 3 | Start POC on anonymized data in sandbox, swap endpoint via env var |
| SharePoint Read-Only App Registration | Client IAM Team | Week 1, Day 5 | Export 100 sample policy PDFs manually into Azure Blob for ingestion dev |
| Scanned PDFs fail plain text extraction | FDE Engineering | Week 2 | Auto-route low-text pages (`< 40` chars) to Azure Document Intelligence |

---

## Practice Questions

### Q1. Two weeks into a 4-week pilot, a stakeholder asks to add a Microsoft Teams bot integration when only a Web UI was scoped. How does an FDE respond?
::: details Show Answer
Acknowledge the value cleanly, explain the exact delivery impact (*"Teams Bot Framework + Entra manifest + webhook approval adds ~1.5 weeks of infra/QA"*), and offer a clear trade-off: **either keep Web UI first to hit the Week 4 pilot KPI target and schedule Teams as Milestone 2, OR swap out another lower-priority Web feature if Teams is mandatory for Pilot Day 1.**
:::

### Q2. Why draw **two** separate architecture diagrams for enterprise clients (one Functional System Diagram + one Security/Network Data-Flow Diagram)?
::: details Show Answer
Product/Engineering stakeholders review components and user flows; **InfoSec & Cloud Infra teams review trust boundaries, TLS, VNet subnets, Key Vault secrets, and PII egress**. Giving InfoSec a dedicated network/identity diagram cuts security review back-and-forth dramatically.
:::

---

**Next:** [10.4 Business & Technical Docs (BRD, SDD, TDD, SOW) →](/roadmap/phase-10-fde-consulting-and-delivery/04-business-and-technical-docs)
