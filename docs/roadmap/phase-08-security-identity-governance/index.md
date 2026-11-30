# Phase 8 — Security, Identity & Enterprise AI Governance

**Goal:** Build AI systems that enterprise security, legal, and compliance teams actually approve for production.

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **8.1** | **Security Fundamentals** (AuthN vs. AuthZ, BOLA defense, Key Vault / Managed Identity, TLS, audit logs) | **Live** | [Open 8.1 →](/roadmap/phase-08-security-identity-governance/01-security-fundamentals) |
| **8.2** | **Identity & Access Management (IAM)** (OAuth 2.0, OIDC, **Microsoft Entra ID** JWKS/JWT, RBAC, OBO) | **Live** | [Open 8.2 →](/roadmap/phase-08-security-identity-governance/02-identity-and-access-management) |
| **8.3** | **AI Security & Threat Modeling** (OWASP LLM Top 10, direct/indirect prompt injection, Lethal Trifecta) | **Live** | [Open 8.3 →](/roadmap/phase-08-security-identity-governance/03-ai-security) |
| **8.4** | **AI Data Security & PII** (detect-mask-rehydrate, Presidio, ZDR, log scrubbing, deletion cascades) | **Live** | [Open 8.4 →](/roadmap/phase-08-security-identity-governance/04-ai-data-security) |
| **8.5** | **RAG Security & Tenant Isolation** (pre-filtered ACLs, PostgreSQL RLS, scoped caches, sync latency) | **Live** | [Open 8.5 →](/roadmap/phase-08-security-identity-governance/05-rag-security) |
| **8.6** | **Agent Security & Sandboxing** (microVM code sandboxes, SSRF IP guards, OBO scope, audit trails) | **Live** | [Open 8.6 →](/roadmap/phase-08-security-identity-governance/06-agent-security) |
| **8.7** | **Guardrails & Content Safety** (deterministic vs. **Azure Content Safety** / Bedrock / NeMo Guardrails) | **Live** | [Open 8.7 →](/roadmap/phase-08-security-identity-governance/07-guardrails) |
| **8.8** | **Enterprise AI Governance** (CISO review, EU/US data residency, NIST/EU AI Act, kill-switches) | **Live** | [Open 8.8 →](/roadmap/phase-08-security-identity-governance/08-enterprise-governance) |

---

## Phase 8 Checkpoint Project

> **Harden your RAG/Agent assistant** with OIDC authentication, role-based document access control (no cross-tenant/unauthorized chunk leaks), PII redaction, and approval audit logs.
