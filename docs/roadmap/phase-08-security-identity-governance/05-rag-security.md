# 8.5 RAG Security & Tenant Isolation

## Why an FDE Needs This

The #1 blocker in enterprise RAG security reviews is simple: **"If an HR Director and a Marketing Intern ask the same question, prove the Marketing Intern can never receive answers derived from confidential HR compensation docs—and prove Tenant A can never hit Tenant B's cached response!"**

---

## Core Topics Checklist

- **Four Mandatory Isolation Boundaries:**
  1. **Ingestion ACL Capture:** Recording `allowed_principals` (`user:alice`, `group:hr-admins`) per document/chunk
  2. **Pre-Filtered Retrieval:** Enforcing `tenant_id` + ACL overlap **inside** the vector/BM25 database query (`pgvector` / Qdrant) + PostgreSQL Row-Level Security (RLS)
  3. **Cache Isolation:** Keying Redis / semantic caches on **`(tenant_id, acl_fingerprint, query)`**—never globally on `query` alone!
  4. **Permission Sync Latency:** Propagating revoked access via webhooks / short TTLs so fired employees lose RAG access immediately

---

## 1. End-to-End Permission-Aware RAG Query Flow

```mermaid
flowchart LR
    Req["POST /rag/query\n(Verified JWT -> user + groups)"] --> Cache{"Redis Cache Lookup\nkey = hash(tenant + sorted_groups + query)"}
    Cache -- Hit --> Out["Return Cached Cited Answer"]
    Cache -- Miss --> VDB["pgvector / Qdrant\nWHERE tenant_id=$1 AND allowed_groups && $2"]
    VDB --> Gen["Grounded Synthesis\n+ Verify Citations"]
    Gen --> StoreCache["Store in Redis (Scoped Key + TTL)"]
    StoreCache --> Out
```

::: danger Critical Security Bug: Global Semantic Cache!
Suppose HR Director Alice asks *"What are the 2026 executive bonus targets?"* and your app saves that answer into a global cache keyed only by `embedding(question)`. Five minutes later, Intern Bob asks *"2026 executive bonus?"*—**a global semantic cache hands Alice's confidential HR answer straight to Bob!** Always scope caches by **`(tenant_id, acl_hash)`** or disable cross-user caching on ACL-restricted corpora.
:::

---

## 2. PostgreSQL Row-Level Security (RLS) as a Safety Net

In multi-tenant SaaS apps, **defense-in-depth** adds PostgreSQL RLS so even if an application developer forgets `WHERE tenant_id = $1` on a query, the database itself refuses cross-tenant rows:

```sql
ALTER TABLE doc_chunks ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON doc_chunks
    USING (tenant_id = current_setting('app.current_tenant_id', true));
```

---

## Practice Questions

### Q1. An employee leaves the Finance team (`group:finance` removed in Okta at 9:00 AM), yet at 11:00 AM they still see Finance RAG answers. List two places stale permissions could be hiding.
::: details Show Answer
1. **Long-lived JWT claims cached in browser/Redis:** Wait times until JWT expiry (`1–8h`) leave old `roles/groups` active unless short token lifetimes (`15–60 min`) or lightweight group-membership lookups are checked on sensitive queries.
2. **Stale ACL metadata synced only nightly in the vector DB:** If SharePoint/Confluence permissions changed without an immediate webhook updating `allowed_groups` in `doc_chunks`, retrieval still honors yesterday's ACLs until the next batch sweep.
:::

### Q2. Why is **early authorization filtering** in the vector/SQL database strictly superior to retrieving Top-20 vectors first and filtering permissions in Python?
::: details Show Answer
Post-filtering in Python fails in two ways: (1) if all 20 returned vectors happen to belong to restricted HR files, filtering in Python drops everything and falsely tells the user `"No results found"` even though permitted files existed at rank `#21`; and (2) fetching restricted chunks into app memory violates least privilege unnecessarily.
:::

---

**Next:** [8.6 Agent Security & Sandboxing →](/roadmap/phase-08-security-identity-governance/06-agent-security)
