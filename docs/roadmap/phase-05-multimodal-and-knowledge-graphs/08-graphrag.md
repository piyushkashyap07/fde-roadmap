# 5.8 GraphRAG

## Why an FDE Needs This

Standard vector RAG hits two well-known walls:
1. **Multi-Hop Relationship Questions:** *"Which teams own services that depend on Vendor X and suffered a P1 incident last quarter?"*—the answer lives across 3 separate entities connected via edges, not inside one 500-token paragraph!
2. **Global Corpus Sense-Making:** *"What are the top 5 recurring root causes across all 3,000 postmortems?"*—Top-5 cosine chunks only see 5 docs out of 3,000!

**GraphRAG** fuses **Vector/Keyword Search** with **Knowledge Graph traversal (and Community Summaries)** so the LLM sees both rich evidence chunks and explicit connected facts.

---

## Core Topics Checklist

- **Pattern 1 — Hybrid Vector + Graph Expansion:** Use vector search to locate exact entry chunks/entities -> run bounded `1–2`-hop Cypher traversal -> pass both chunk evidence and connected graph neighborhood to the LLM
- **Pattern 2 — Global Community Summaries (Microsoft GraphRAG):** Cluster tightly linked entities into communities -> pre-summarize communities at ingestion -> answer corpus-wide thematic questions via map-reduce!
- **Pattern 3 — Text-to-Cypher (With Guardrails):** Converting natural language questions into read-only, schema-pinned Cypher queries (`WHERE n.tenant_id = $tenant_id`)
- **ACL Enforcement:** Ensuring graph traversal **never** crosses unauthorized edges into restricted tenant/group nodes!

---

## 1. Hybrid Vector + Graph Expansion Architecture

```mermaid
flowchart TD
    Q["User Question"] --> Ret["1. Hybrid Search (pgvector / Qdrant)\nFind Top-K Seed Chunks + Entity IDs"]
    Ret --> Graph["2. Neo4j 1–2 Hop Expansion\n(Filter Every Node/Edge by allowed_groups!)"]
    Ret --> Evidence["Seed Chunk Evidence Text"]
    Graph --> Facts["Connected Entities & Paths\n(Service -> DEPENDS_ON -> Vendor)"]
    Evidence --> Synth["3. Grounded LLM Synthesis + Citations"]
    Facts --> Synth
```

Notice why keeping **source chunk links (`chunk_id`)** on every Graph edge matters: when the graph reveals `VendorA -> SUPPLIES -> ModuleX`, the LLM can still pull the exact **source contract paragraph** and verify dates/clauses before answering!

---

## 2. Production Hybrid Vector + Neo4j Context Pattern

```python
async def graph_rag_context(
    query_vec: list[float],
    user_groups: list[str],
    vector_search_fn,
    neo4j_driver,
) -> dict:
    # Step 1: Pre-filtered vector retrieval finds permitted entry chunks & entity IDs
    seed_chunks = vector_search_fn(query_vec, allowed_groups=user_groups, top_k=5)
    seed_entities = list({eid for c in seed_chunks for eid in c.get("entity_names", [])})

    # Step 2: Expand 1..2 hops in Neo4j while strictly enforcing group ACLs on EVERY node!
    cypher = """
    MATCH (start)-[r*1..2]-(neighbor)
    WHERE start.name IN $entities
      AND ALL(n IN [start, neighbor] WHERE ANY(g IN n.allowed_groups WHERE g IN $user_groups))
    RETURN start.name AS src, [rel IN r | type(rel)] AS rel_chain, neighbor.name AS dst
    LIMIT 40
    """
    with neo4j_driver.session() as session:
        graph_paths = [rec.data() for rec in session.run(cypher, entities=seed_entities, user_groups=user_groups)]

    return {"chunks": seed_chunks, "graph_paths": graph_paths}
```

---

## 3. When NOT to Use GraphRAG

GraphRAG adds real ingestion complexity (LLM entity extraction cost + Entity Resolution + Neo4j hosting + dual-write ACL sync):
- **Do NOT add GraphRAG** for standard policy lookup / FAQ / single-doc search—**Hybrid Search (BM25 + Dense) + Cross-Encoder Reranking (Phase 4.6)** is 5× simpler, cheaper, and just as accurate there!
- **Add GraphRAG** specifically when evaluations prove standard Hybrid RAG misses **multi-hop dependency chains** or **corpus-wide aggregate themes**.

---

## Practice Questions

### Q1. A GraphRAG assistant correctly filters seed chunks by `user_groups` in `pgvector`, then runs `MATCH (start)-[*1..2]-(neighbor) RETURN neighbor` in Neo4j *without* checking ACLs on `neighbor`. What security vulnerability just occurred?
::: details Show Answer
**Graph-hop privilege escalation!** Even though the user only had permission to read `start`, a 1–2 hop traversal walks right across edges into confidential `neighbor` nodes (`HR_Salary_Review`, restricted contracts) and leaks them into the LLM context. **Always enforce ACL checks on every traversed node and edge inside Cypher.**
:::

### Q2. Why is Microsoft GraphRAG's "Community Summary" pattern effective for *"What are the biggest systemic risks across our 5,000 incident reports?"* when `top_k=10` vector search fails?
::: details Show Answer
`top_k=10` vector search only samples 10 out of 5,000 incidents—missing systemic patterns across the other 4,990. Pre-clustering the entity graph into **hierarchical communities** and pre-generating summaries per cluster lets query time synthesize answers across the **entire corpus** cleanly via map-reduce.
:::

---

**Next:** [Phase 5 Overview & Checkpoint Project →](/roadmap/phase-05-multimodal-and-knowledge-graphs/) | [Phase 6 — AI Agents & Agentic Workflows →](/roadmap/phase-06-ai-agents/)
