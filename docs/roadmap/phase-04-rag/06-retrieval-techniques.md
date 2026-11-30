# 4.6 Retrieval Techniques (Hybrid Search & Reranking)

## Why an FDE Needs This

Pure vector search gets you 60%–70% of the way there and then fails unpredictably on product codes, acronyms, legal clauses, and multi-aspect user questions. The highest-ROI upgrade in enterprise RAG is combining **Dense Semantic Search + Sparse Keyword Search (BM25 / `tsvector`)** via **Reciprocal Rank Fusion (RRF)**, followed by a **Cross-Encoder Reranker**.

---

## Core Topics Checklist

- **Sparse vs. Dense:** Keyword search (`BM25` / PostgreSQL `tsvector` + `ts_rank`) vs. dense vector similarity
- **Hybrid Search + RRF:** Merging keyword rankings and semantic rankings cleanly without fragile score-scale normalization
- **Query Optimization:** **Query rewriting** (resolving pronouns like *"What about in Germany?"* from chat history), **Multi-Query expansion**, **HyDE**
- **Two-Stage Retrieval + Reranking:** Fast bi-encoder hybrid candidate fetch (`Top 25–40`) -> slower, high-precision **Cross-Encoder Reranker** (`Cohere Rerank` / `BGE-reranker`) -> `Top 5`
- **Parent–Child Retrieval:** Match small focused child chunks, pass parent context section to the LLM

---

## 1. Two-Stage Retrieval Pipeline

```mermaid
flowchart LR
    Q["User Query\n(+ Rewrite from History)"] --> Dense["Dense Vector Top 25\n(pgvector HNSW)"]
    Q --> Sparse["Keyword BM25 Top 25\n(Postgres tsvector)"]
    Dense --> RRF["Reciprocal Rank Fusion\nscore = sum(1 / (60 + rank))"]
    Sparse --> RRF
    RRF --> Rerank["Cross-Encoder Reranker\n(Scores Query + Chunk Jointly)"]
    Rerank --> Top5["Top 5 High-Signal Chunks -> LLM"]
```

---

## 2. Reciprocal Rank Fusion (RRF) in Python

Cosine similarity lives in `[0, 1]` while `BM25` scores are unbounded floats (`0` to `25+`), so raw weighted averaging breaks easily. **RRF merges ranked lists cleanly by rank position alone:**

```python
def reciprocal_rank_fusion(
    ranked_lists: list[list[str]],
    k: int = 60,
    top_n: int = 20,
) -> list[tuple[str, float]]:
    """Fuse multiple ranked chunk-ID lists into one combined ranking."""
    scores: dict[str, float] = {}
    for results in ranked_lists:
        for rank, chunk_id in enumerate(results, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0.0) + 1.0 / (k + rank)

    return sorted(scores.items(), key=lambda item: item[1], reverse=True)[:top_n]
```

---

## 3. Why Cross-Encoder Reranking Works So Well

- **Bi-Encoders (Embeddings):** Encode the query and document *independently* into fixed vectors—ultra fast (`< 5ms` across millions of chunks), but misses subtle token-level negation or phrase interactions.
- **Cross-Encoders (`Cohere Rerank`, `bge-reranker-v2-m3`):** Feed `(query, candidate_chunk)` **together** through cross-attention! Too slow to run over 100,000 docs, but scoring `25–40` hybrid candidates takes ~`100–200ms` and routinely lifts Top-5 precision by **15%–25%**.

---

## 4. Query Rewriting for Multi-Turn Chat

Never pass raw conversational follow-ups like **"Does that apply to contractors too?"** straight to vector search—the retriever has no idea what *"that"* refers to!
1. Run a fast `gpt-4o-mini` rewrite step conditioned on the last 2 turns -> `"Do company travel meal reimbursement limits apply to contractors?"`
2. Feed the **standalone rewritten query** to Hybrid Search, while still keeping the conversation natural in the answer step.

---

## Practice Questions

### Q1. Why use Reciprocal Rank Fusion (`1 / (60 + rank)`) instead of `0.5 * cosine_score + 0.5 * bm25_score`?
::: details Show Answer
Cosine similarity sits in `[-1, 1]` (often clustered tightly between `0.72` and `0.86`), whereas BM25 scores depend on term frequencies and document lengths and can range from `1.2` to `30+`. Adding mismatched scales lets BM25 dominate unpredictably; **RRF depends only on rank order (`1, 2, 3...`)**, requiring zero score calibration!
:::

### Q2. Why can't you just run a Cross-Encoder Reranker over all 500,000 chunks directly and drop the vector database?
::: details Show Answer
A Cross-Encoder runs full transformer attention across `(query + chunk)` for **every pair** at query time—scanning 500,000 chunks per query would take minutes instead of milliseconds. **Two-stage retrieval** uses fast vector + BM25 search to narrow 500k -> 30 candidates in `15ms`, then lets the Cross-Encoder refine `30 -> 5` cleanly.
:::

---

**Next:** [4.7 RAG Pipelines & Citations →](/roadmap/phase-04-rag/07-rag-pipelines)
