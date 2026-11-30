# 8.1 Security Fundamentals

## Why an FDE Needs This

You can build the smartest RAG + LangGraph system in the world, and **one security review finding**—plaintext secrets in Git, unencrypted traffic, missing audit logs, or overly permissive database credentials—will block production launch for months. Security isn't a final polish step; FDEs bake **AuthN, AuthZ, Least Privilege, Secrets Management, Encryption, and Tamper-Evident Audit Logging** in from Commit #1.

---

## Core Topics Checklist

- **AuthN vs. AuthZ:** Verifying *who* the caller is (Authentication) vs. *what* they are allowed to touch (Authorization)
- **Least Privilege & Defense-in-Depth:** Read-only DB roles for SQL agents, narrow API scopes, never trusting client-supplied IDs
- **Secrets Management:** `.env` only in local dev -> **Azure Key Vault** / **AWS Secrets Manager** + **Managed Identities** (passwordless auth in cloud!)
- **Encryption:** TLS 1.2/1.3 **in transit** (`https://`, encrypted DB/Redis sockets) + AES-256 **at rest** (managed keys / CMK)
- **Security Audit Logging:** Recording auth decisions, permission denials, and sensitive actions without ever logging secrets or raw PII

---

## 1. Defense-in-Depth Layers in an FDE Backend

```mermaid
flowchart LR
    Edge["TLS 1.3 + WAF\n(In-Transit Encryption)"] --> AuthN["OIDC / Entra ID JWT Verification\n(Authentication)"]
    AuthN --> AuthZ["RBAC + Tenant Isolation\n(Authorization)"]
    AuthZ --> App["FastAPI App\n(Key Vault / Managed Identity)"]
    App --> DB[("PostgreSQL RLS / pgvector\nEncrypted at Rest")]
```

| Principle | Anti-Pattern to Avoid | Enterprise FDE Standard |
| :--- | :--- | :--- |
| **AuthN vs. AuthZ** | Checking only *"is user logged in?"* | Verify JWT signature (`AuthN`), then check `tenant_id` & `roles` on **every endpoint & DB row (`AuthZ`)** |
| **Secrets** | Hardcoding API keys or committing `.env` | Load secrets from **Azure Key Vault / Managed Identity** at runtime; rotate immediately on any leak |
| **Least Privilege** | Giving every service DB superuser `postgres` | Separate `migrator` role (DDL) from runtime `app_user` role (CRUD) and `sql_agent_ro` (read-only) |
| **Security Logging** | `logger.info(f"Login failed headers={request.headers}")` | Log `user_id`, `tenant_id`, `action`, `resource_id`, `decision`—**redact `Authorization` & tokens!** |

---

## 2. Passwordless Cloud Auth (Azure Managed Identity)

Even better than storing long-lived `AZURE_OPENAI_API_KEY` or Postgres passwords in Key Vault is **Managed Identity (Workload Identity / AWS IAM Roles)**:
- Azure automatically injects short-lived OAuth tokens into your Container App / AKS Pod (`DefaultAzureCredential()`), so **zero static API keys sit in env vars or `.env` files to steal or expire**.

---

## Practice Questions

### Q1. A FastAPI endpoint verifies a valid JWT token via `verify_jwt(token)` and then executes `SELECT * FROM invoices WHERE id = $1` using the `invoice_id` from the URL. An attacker logged in as Tenant A passes Tenant B's `invoice_id` and reads Tenant B's invoice! What vulnerability is this?
::: details Show Answer
**BOLA / IDOR (Broken Object-Level Authorization)**—the API verified **Authentication** (valid user), but skipped **Authorization** (`AND tenant_id = $2` using the verified `tenant_id` from the JWT)! Every single query must scope by the caller's server-verified `tenant_id` / permissions.
:::

### Q2. Why does security logging specifically warn against printing full `request.headers` or exception locals on 500 errors?
::: details Show Answer
Full request headers contain live `Authorization: Bearer ...` JWTs, `Cookie` session tokens, and webhook secrets (`X-API-Key`). Dumping them into centralized log aggregators exposes live credentials to anyone with read access to logs.
:::

---

**Next:** [8.2 Identity & Access Management (IAM) →](/roadmap/phase-08-security-identity-governance/02-identity-and-access-management)
