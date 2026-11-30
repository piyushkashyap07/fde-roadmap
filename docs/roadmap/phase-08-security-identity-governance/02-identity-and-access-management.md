# 8.2 Identity & Access Management (IAM)

## Why an FDE Needs This

Enterprise clients will **not** adopt yet another username/password login screen—they require Single Sign-On (**SSO**) integrated with their corporate identity provider (**Microsoft Entra ID**, **Okta**, or **Ping**), mapping Active Directory security groups cleanly into **RBAC (Role-Based Access Control)** inside your FastAPI backend and RAG/MCP layers.

---

## Core Topics Checklist

- **SSO Standards:** **OAuth 2.0** (delegated authorization / access tokens) vs. **OpenID Connect (OIDC)** (authentication identity layer + ID tokens on top of OAuth 2.0) vs. SAML 2.0
- **JWT Verification in FastAPI:** Validating signature via IdP **JWKS** public keys, `iss` (issuer), `aud` (audience), and `exp` (expiry)—never `verify_signature=False`!
- **Microsoft Entra ID & RBAC:** Mapping `roles` / `groups` claims (handling **group overage** when a user belongs to 200+ AD groups!)
- **Human vs. Service Identities:** Interactive user OAuth flows (Authorization Code + PKCE / On-Behalf-Of `OBO`) vs. Machine-to-Machine (`Client Credentials` / Managed Identity)

---

## 1. OIDC + JWT Validation Flow in FastAPI

```mermaid
sequenceDiagram
    participant Browser as Employee Browser
    participant Entra as Microsoft Entra ID / Okta
    participant API as FastAPI Backend

    Browser->>Entra: 1. Login via SSO (Auth Code + PKCE)
    Entra-->>Browser: 2. Signed JWT Access Token (aud, tid, groups/roles)
    Browser->>API: 3. GET /rag/query (Authorization: Bearer <jwt>)
    API->>Entra: 4. Fetch cached JWKS public keys (/.well-known/jwks.json)
    API->>API: 5. Verify sig + iss + aud + exp -> Extract AuthContext
```

```python
from fastapi import Depends, HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt  # PyJWT
from pydantic import BaseModel

bearer_scheme = HTTPBearer()
JWKS_CLIENT = jwt.PyJWKClient("https://login.microsoftonline.com/<tenant>/discovery/v2.0/keys")


class AuthContext(BaseModel):
    user_id: str
    tenant_id: str
    roles: list[str]


def get_current_user(creds: HTTPAuthorizationCredentials = Security(bearer_scheme)) -> AuthContext:
    token = creds.credentials
    try:
        signing_key = JWKS_CLIENT.get_signing_key_from_jwt(token).key
        claims = jwt.decode(
            token,
            signing_key,
            algorithms=["RS256"],
            audience="api://fde-enterprise-assistant",
            issuer="https://login.microsoftonline.com/<tenant>/v2.0",
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired token") from exc

    return AuthContext(
        user_id=claims["oid"],
        tenant_id=claims["tid"],
        roles=claims.get("roles", []),
    )
```

---

## 2. Three Enterprise IAM Realities (Know These Before Client Meetings!)

1. **Entra ID Group Overage (`> 200` Groups):** JWT cookies/headers have size limits. If an employee belongs to more than 200 AD groups, Entra ID omits `"groups"` from the JWT and sends `_claim_names` instead—your backend must fall back to querying Microsoft Graph `/me/transitiveMemberOf` (and cache briefly in Redis)!
2. **Service Principals vs. On-Behalf-Of (OBO):**
   - Nightly SharePoint ingestion uses a **Service Principal (`client_credentials`)** to read documents + capture each doc's ACL group IDs.
   - Live user chat queries pass the **signed-in user's identity (or OBO token)** when calling SharePoint/Jira MCP servers so the user never borrows the ingestion pipeline's broad service permissions!
3. **Never Trust `jwt.decode(..., verify_signature=False)`:** Decoding without verifying `sig`, `aud`, and `iss` lets an attacker forge any `tid`/`roles` payload in 10 seconds with `jwt.io`.

---

## Practice Questions

### Q1. An engineer runs `jwt.decode(token, signing_key, algorithms=["RS256"])` in FastAPI **without** checking `audience` (`aud`), reusing a shared Okta/Entra domain across multiple company apps. What can go wrong?
::: details Show Answer
**Token confusion / cross-service replay!** A valid JWT issued for a completely different low-privilege app (e.g., internal Cafeteria Menu App) on the same Identity Provider will verify cleanly against the shared JWKS key and grant access to your sensitive FDE backend unless `audience=` and `issuer=` are strictly validated.
:::

### Q2. Why is **Authorization Code + PKCE** used for browser/SPA logins instead of putting `client_secret` inside React/Next.js frontend code?
::: details Show Answer
Any secret bundled inside browser JavaScript is **completely public** to any user opening DevTools. Authorization Code + PKCE keeps SPAs secret-free while binding the token exchange cryptographically to a one-time `code_verifier`.
:::

---

**Next:** [8.3 AI Security & Threat Modeling →](/roadmap/phase-08-security-identity-governance/03-ai-security)
