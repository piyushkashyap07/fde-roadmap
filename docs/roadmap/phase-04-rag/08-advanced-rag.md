# 4.8 Advanced RAG

## Why an FDE Needs This

Standard single-shot RAG (`1 query -> 1 search -> 1 answer`) breaks on **comparative queries** (*"Compare our 2024 vs. 2026 vendor SLAs"*), **structured filter queries** (*"Show failed P1 tickets from last month assigned to Payments"*), and **multi-hop questions** spanning entities across files. Advanced RAG turns static search into an intelligent, adaptive retrieval workflow—while keeping latency & cost under control.

---

## Core Topics Checklist

- **Query Routing & Self-Querying:** Extracting explicit SQL/metadata filters (`year=2025`, `department="finance"`) from natural language
- **Sub-Query Decomposition:** Breaking complex multi-part questions into parallel sub-searches
- **Corrective RAG (CRAG) / Adaptive Retrieval:** Inspecting retrieval quality and triggering rewritten queries or fallback search when initial chunks score poorly
- **Agentic RAG:** Treating search + SQL + APIs as tools inside a bounded loop (bridging into **Phase 6 Agents**)
- **GraphRAG & Multimodal RAG Previews:** Multi-hop entity relationships (Neo4j -> Phase 5.4) and charts/diagrams in PDFs (VLMs -> Phase 5.1)

---

## 1. Four High-ROI Advanced RAG Patterns

### A. Self-Query Metadata Extraction

If a user asks *"Summarize SOC2 audit exceptions from Q3 2026"*, running semantic search alone might pull Q3 **2024** audits too! Use a fast mini-model + Pydantic schema to extract structured filters **before** querying `pgvector`/Qdrant:

```python
from typing import Optional
from pydantic import BaseModel


class SearchPlan(BaseModel):
    semantic_query: str
    year: Optional[int] = None
    doc_type: Optional[str] = None  # e.g., "soc2_audit", "policy", "runbook"
```

### B. Sub-Query Decomposition (Parallel Multi-Hop)

For *"How does Acme's refund policy differ between Enterprise and Starter plans?"*, split into two concurrent searches (`asyncio.gather`):
- Sub-query 1: `"Acme Enterprise plan refund policy"`
- Sub-query 2: `"Acme Starter plan refund policy"`
Then fuse and pass top evidence from *both* plans to the final synthesizer!

### C. Corrective RAG (CRAG) Quality Loop

```mermaid
flowchart TD
    Q["User Query"] --> Ret["Hybrid Search + Rerank"]
    Ret --> Check{"Top chunk rerank\nscore >= 0.45?"}
    Check -- Yes --> Gen["Generate Cited Answer"]
    Check -- No --> Rewrite["Rewrite / Broaden Query\n(Max 1 Retry)"]
    Rewrite --> Ret2["Second Retrieval Attempt"]
    Ret2 --> Check2{"Evidence Found?"}
    Check2 -- Yes --> Gen
    Check2 -- No --> Abstain["Abstain Cleanly / Escalate"]
```

### D. When to Step Up to GraphRAG or Multimodal RAG *(Phase 5)*

- **GraphRAG:** When questions ask global themes or multi-hop chains (*"Which approved vendors supply components to both Project Apollo and Project Helios?"*) that Top-5 isolated chunks cannot join.
- **Multimodal RAG:** When critical answers live inside scanned architecture diagrams, charts, or UI screenshots (embed or parse pages via Vision Language Models).

---

## 2. Keeping Advanced RAG Fast (Latency Budget Discipline)

Every extra LLM hop adds `400ms–1,500ms` of latency before streaming even begins:
- **Never run Agentic multi-hop loops unconditionally**—route simple queries directly to fast single-pass Hybrid RAG, and trigger query decomposition / CRAG retries only when needed.
- Run independent sub-queries and reranks **concurrently** (`asyncio.gather`), never sequentially.

---

## Practice Questions

### Q1. Why can a purely Agentic RAG system (where the LLM decides step-by-step how many searches to run) feel frustratingly slow in interactive Slack/web chat compared to deterministic Hybrid RAG?
::: details Show Answer
Each agentic decide -> search -> observe -> synthesize step adds an extra serial LLM round-trip (`1–2s` each), driving Time-to-First-Token to `4–8+ seconds` on routine FAQ queries. **Default to fast single-pass Hybrid RAG + Reranking**, and reserve multi-step Agentic loops only when a lightweight classifier detects multi-hop comparisons or low initial retrieval scores.
:::

### Q2. A user asks *"List all open invoices for Acme from 2025."* Why does pure vector search fail even with `top_k=10`?
::: details Show Answer
`"from 2025"` and `"open"` are **exact metadata predicates**, while a vector store finds only the nearest `top_k` semantic chunks regardless of completeness. Use **Self-Query filtering** (or route structured counting/filtering queries directly to **PostgreSQL SQL**) instead of guessing with `top_k` vector similarity.
:::

---

**Next:** [4.9 RAG Evaluation (RAGAS & LLM-as-a-Judge) →](/roadmap/phase-04-rag/09-rag-evaluation)
