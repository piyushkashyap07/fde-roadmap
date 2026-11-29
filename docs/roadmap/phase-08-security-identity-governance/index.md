# Phase 8 — Security, Identity & Enterprise AI Governance

::: info Status: Coming Soon
Detailed RBAC/Entra ID guides, permission-aware RAG architectures, and guardrail patterns are coming soon.
:::

**Goal:** Build AI systems that enterprise security, legal, and compliance teams actually approve for production.

## Planned Modules

- **8.1 Security Fundamentals:** AuthN vs. AuthZ, least privilege, secrets management, encryption, security logging.
- **8.2 Identity & Access Management (IAM):** SSO, OAuth 2.0, OpenID Connect (OIDC), Microsoft Entra ID / RBAC, user vs. service identities.
- **8.3 AI Security:** Prompt injection, indirect prompt injection, jailbreaks, data leakage, tool misuse, excessive agent permissions.
- **8.4 AI Data Security:** PII classification, detection, masking/redaction, retention policies.
- **8.5 RAG Security:** Document-level permissions, user-level ACL filtering at retrieval time, tenant isolation.
- **8.6 Agent Security:** Scoped tool permissions, approval gates, audit trails, safe execution sandboxes.
- **8.7 Guardrails:** Input/output policy validation, content filtering, NeMo Guardrails & cloud guardrails (Azure AI Content Safety, AWS Bedrock Guardrails).
- **8.8 Enterprise Governance:** Risk assessment, auditability, data residency, human oversight documentation.

## Phase 8 Checkpoint Project

> **Harden your RAG/Agent assistant** with OIDC authentication, role-based document access control (no cross-tenant/unauthorized chunk leaks), PII redaction, and approval audit logs.
