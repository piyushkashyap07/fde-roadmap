# 4.1 RAG Fundamentals

## Why an FDE Needs This

Enterprise AI engagements almost always start with the same requirement: *"Let employees ask questions over our private SharePoint PDFs, Confluence wikis, Jira tickets, and SQL docs—and cite exact sources without leaking confidential data."* **Retrieval-Augmented Generation (RAG)** solves this by retrieving relevant, permission-filtered private facts at query time instead of stuffing static facts into model weights.

---

## Core Topics Checklist

- **Why RAG Exists:** Overcoming knowledge cutoffs, private/rapidly changing enterprise data, verifiability via citations, and **document-level ACL enforcement**
- **Two Core Stages:** Offline **Indexing Pipeline** (load -> parse -> chunk -> embed -> upsert) vs. Online **Query Pipeline** (embed query -> hybrid search + ACL filter -> rerank -> prompt -> cite)
- **RAG vs. Fine-Tuning vs. Long Context:** Choosing the right tool (or combining them)
- **Key Failure Modes:** Garbage-in ingestion, missing keywords (`SKU-942`), ACL leakage, and retrieval silence

---

## 1. End-to-End RAG Architecture

```mermaid
flowchart TD
    subgraph Offline["Offline Ingestion Pipeline"]
        Docs["PDF / Confluence / Jira"] --> Parse["Extract Text + Tables + ACLs"]
        Parse --> Chunk["Chunk + Overlap"]
        Chunk --> Embed["Embedding Model"]
        Embed --> VDB[("PostgreSQL pgvector / Qdrant\n(Vectors + BM25 + ACLs)")]
    end

    subgraph Online["Online Query Pipeline"]
        Q["User Query + JWT Identity"] --> Hyb["Hybrid Search + Pre-Filter ACLs"]
        VDB --> Hyb
        Hyb --> Rerank["Cross-Encoder Reranker (Top 20 -> Top 5)"]
        Rerank --> LLM["LLM Grounded Generation + Inline Citations"]
    end
```

---

## 2. RAG vs. Fine-Tuning vs. Long Context

| Approach | Best Used For | Why NOT Use Alone for Knowledge |
| :--- | :--- | :--- |
| **RAG** | **Facts, policies, tickets, changing docs, citations, tenant ACLs** | Needs clean parsing, chunking, and retrieval evaluation |
| **Fine-Tuning** *(LoRA/SFT)* | Teaching **tone, style, domain taxonomy, tool syntax, or compact classification** | Cannot cleanly delete/update a single expired PDF, no built-in per-user ACLs, still hallucinates citations |
| **Long Context** *(128k–1M window)* | Analyzing **1–3 full contracts or a single repo snapshot** on demand | Too slow (`TTFT`) and too expensive to scan 100,000 company docs on every chat turn |

::: tip The Golden Rule for Clients
*"Fine-tuning teaches the model **how** to speak or behave; **RAG** supplies **what** private facts it knows right now."*
:::

---

## 3. Why "Naive RAG" Fails in Production

A 30-line tutorial RAG script (`RecursiveCharacterTextSplitter` + cosine similarity Top-3) usually gets ~50% accuracy on real client data because:
1. **PDF tables shred into nonsense** if parsed naively with plain `pypdf`.
2. **Exact IDs (`ERR_AUTH_403`, product SKUs)** match poorly on dense semantic vectors alone -> needs **Hybrid Search (BM25 + Dense)**.
3. **Top-5 retrieval misses multi-page context or pulls wrong sections** -> needs **Reranking + Metadata Filtering + RAGAS Evals**.

---

## Practice Questions

### Q1. A healthcare enterprise asks to fine-tune Llama 3 every night on newly uploaded clinical guidelines so doctors can query them with citations and strict department permissions. Why should you recommend RAG instead?
::: details Show Answer
1. **Staleness & Deletion:** Updating or revoking a single superseded PDF policy takes 1 second in a RAG vector store vs. expensive retraining cycles (and forgotten facts linger in weights).
2. **Permissions (ACLs):** RAG pre-filters chunks per doctor's department (`WHERE allowed_roles && user_roles`) at query time; weights cannot isolate per-user permissions.
3. **Verifiable Citations:** RAG links claims directly to exact source chunk IDs and page numbers.
:::

### Q2. When does stuffing a full 40-page PDF directly into a 128k-token prompt beat chunked RAG?
::: details Show Answer
When the user wants a **holistic review of one or two self-contained documents** ("Compare all obligations across Contract A and Contract B" or "Summarize every risk across this single audit report") where chunking risks missing dispersed clauses and total volume fits easily inside the context window.
:::

---

**Next:** [4.2 Document Processing →](/roadmap/phase-04-rag/02-document-processing)
