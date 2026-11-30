# 4.5 Vector Databases (`pgvector` & Qdrant)

## Why an FDE Needs This

Every vector DB demo looks identical for 50 chunks—an exact brute-force scan takes 2 milliseconds. At **500,000+ chunks with strict per-tenant permissions (`ACL`s)**, naive vector stores stall or return zero results after post-filtering. Mastering **`PostgreSQL + pgvector`** (your zero-extra-infra workhorse) and **`Qdrant`** (dedicated vector engine) prepares you for any enterprise scale.

---

## Core Topics Checklist

- **ANN Indexing (Approximate Nearest Neighbor):** Why exact `k-NN` slows at scale vs. **HNSW** (Hierarchical Navigable Small World—fast recall in RAM) and **IVFFlat**
- **Deep Dive 1 — `PostgreSQL + pgvector`:** `vector(1536)` / `halfvec`, `<=>` cosine distance, **`hnsw` index**, native SQL `JOIN`s & strict **pre-filtered ACLs** in one ACID database
- **Deep Dive 2 — `Qdrant`:** Collections, payloads & **indexed payload filtering**, sparse + dense named vectors in one collection
- **Production Operations:** Upserts (`chunk_hash`), deleting stale chunks when source docs are updated/deleted, filtering vs. `ef_search` recall

---

## 1. Choosing Between `pgvector` and Dedicated Vector DBs

| Engine | Best Fit | Key Strength | Watch-Out |
| :--- | :--- | :--- | :--- |
| **PostgreSQL + `pgvector`** *(Default FDE pick)* | `< 10M` vectors when you already run Postgres | **One database** for ACID app data, RBAC/ACLs, BM25 (`tsvector`), and vectors (`JOIN` with zero sync bugs!) | Keep HNSW index within Postgres RAM (`shared_buffers`); use `halfvec` to halve RAM |
| **Qdrant** | High-QPS hybrid vector search, multi-vector / sparse SPLADE, `10M–100M+` chunks | Rust performance, built-in **payload-aware HNSW pre-filtering**, named dense+sparse vectors | Extra service to operate & sync deletions with Postgres |
| **Pinecone / Azure AI Search** | Serverless managed SaaS / Azure-native RBAC | Zero cluster ops; Azure AI Search integrates native OCR/semantic ranker | Vendor cost & network egress/Private Link setup |

---

## 2. Production `pgvector` Schema + HNSW + Pre-Filtered ACL Query

Because embeddings live inside PostgreSQL, **ACL security filters and deletes happen atomically with zero eventual-consistency lag**:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE doc_chunks (
    id              UUID PRIMARY KEY,
    tenant_id       TEXT NOT NULL,
    document_id     UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    allowed_groups  TEXT[] NOT NULL,       -- ACL security groups (e.g. {'eng', 'all-staff'})
    content         TEXT NOT NULL,
    embedding       vector(1536) NOT NULL,
    fts_tsv         tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED
);

-- Fast HNSW cosine index + GIN index for ACL array & BM25 full-text search
CREATE INDEX idx_chunks_hnsw ON doc_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_chunks_acl  ON doc_chunks USING GIN (allowed_groups);
CREATE INDEX idx_chunks_fts  ON doc_chunks USING GIN (fts_tsv);

-- Pre-filtered semantic query (enforces tenant + ACL groups BEFORE picking Top 10!)
SELECT
    id,
    content,
    1 - (embedding <=> $1::vector) AS cosine_similarity
FROM doc_chunks
WHERE tenant_id = 'acme'
  AND allowed_groups && ARRAY['eng', 'all-staff']::text[]
ORDER BY embedding <=> $1::vector
LIMIT 10;
```

::: warning Filtered HNSW Recall Gotcha
If an ACL filter matches only **0.5%** of rows in a 2M-row table, standard HNSW walks the graph and can discard too many unpermitted neighbors, returning fewer than `LIMIT 10` rows!
- In **`pgvector 0.8+`**, enable **`SET LOCAL hnsw.iterative_scan = strict_order;`** so HNSW keeps scanning safely until `LIMIT` permitted rows are found.
- In **Qdrant**, payload indexes allow HNSW graph traversal to stay connected across filtered subsets natively.
:::

---

## 3. Clean Updates & Deletions (Avoid Zombie Chunks!)

When a policy PDF shrinks from **20 chunks down to 12 chunks** on v2 upload:
1. **Delete old chunks first (or wrap in one transaction):** `DELETE FROM doc_chunks WHERE document_id = $1;` then insert the new 12 chunks—otherwise orphaned chunks `#13–#20` from the outdated v1 policy stay searchable forever (*zombie chunks*)!

---

## Practice Questions

### Q1. Why does storing vectors inside **PostgreSQL (`pgvector`)** instead of a separate Pinecone/Chroma instance eliminate an entire class of enterprise security bugs?
::: details Show Answer
With a separate vector DB, updating a user's SharePoint/Okta permissions or deleting a confidential document requires dual writes across two databases—any sync failure or delay causes stale permission leaks or deleted docs staying searchable. In PostgreSQL, **`documents`, `acls`, and `doc_chunks` share one ACID transaction and `ON DELETE CASCADE`**.
:::

### Q2. A legal assistant queries a `pgvector` HNSW index filtered by `WHERE tenant_id = 'small_client'` (only 0.2% of rows) and gets back only 2 rows instead of `LIMIT 10`, even though 500 matching rows exist. Why, and how do you fix it?
::: details Show Answer
Standard HNSW traverses `ef_search` (default `40`) nearest nodes globally first, and only 2 of those 40 happened to belong to `'small_client'`. Fix by enabling **`hnsw.iterative_scan`** (`pgvector 0.8+`), raising `hnsw.ef_search`, or partitioning large multi-tenant tables by `tenant_id`.
:::

---

**Next:** [4.6 Retrieval Techniques (Hybrid Search & Reranking) →](/roadmap/phase-04-rag/06-retrieval-techniques)
