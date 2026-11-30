# 5.6 Knowledge Graphs

## Why an FDE Needs This

Vector search finds paragraphs with similar words—it does **not** natively model multi-hop business topology like *"Supplier A -> supplies -> Component X -> used_in -> Product Z -> owned_by -> Division B"*. A **Knowledge Graph (KG)** captures explicit entities, typed relationships, and attributes so AI systems can reason accurately across connected enterprise data.

---

## Core Topics Checklist

- **Core Primitives:** **Nodes** (Entities with labels like `:Vendor`, `:Person`, `:System`), **Edges** (Directed typed Relationships like `-[:DEPENDS_ON]->`), and **Properties** (`role`, `since`, `confidence`)
- **Ontology / Schema Design:** Constraining allowed entity labels & relationship types *before* running LLM extraction (never let an LLM invent 400 chaotic edge types!)
- **Automated KG Construction:** Extracting structured `(head, relation, tail)` triples with Pydantic Structured Outputs
- **Entity Resolution (Critical!):** Merging duplicate aliases (`"MSFT"`, `"Microsoft"`, `"Microsoft Corp."`) into one canonical entity ID

---

## 1. Defining a Clean Enterprise Graph Ontology

Always constrain extraction to a **strict domain schema** matching the real questions users ask:

```mermaid
flowchart LR
    V["Vendor\n(name, risk_tier)"] -- "SUPPLIES" --> S["Service / Component\n(id, critical)"]
    S -- "RUNS_ON" --> C["CloudRegion\n(provider, region)"]
    E["Engineer\n(email, team)"] -- "OWNS" --> S
```

---

## 2. Structured Triple Extraction + Entity Canonicalization

Never ask an LLM to freely dump untyped triples—enforce your exact allowed labels and relations with **Pydantic (`Literal`)**, then normalize names before inserting into your graph store:

```python
from typing import Literal
from pydantic import BaseModel, Field


class RelationTriple(BaseModel):
    head_name: str
    head_type: Literal["Vendor", "Service", "Engineer", "CloudRegion"]
    relation: Literal["SUPPLIES", "RUNS_ON", "OWNS", "INCIDENT_ON"]
    tail_name: str
    tail_type: Literal["Vendor", "Service", "Engineer", "CloudRegion"]
    evidence_quote: str = Field(..., description="Exact supporting phrase from chunk")


class ExtractedSubgraph(BaseModel):
    triples: list[RelationTriple]


ALIAS_MAP = {
    "msft": "Microsoft",
    "microsoft corp": "Microsoft",
    "azure east us": "eastus",
}


def canonicalize(name: str) -> str:
    key = " ".join(name.lower().strip().rstrip(".").split())
    return ALIAS_MAP.get(key, name.strip())
```

---

## 3. Why Entity Resolution Is the #1 KG Failure Mode

If Contract 1 mentions `"Acme Cloud Ltd"` and Incident Report 9 mentions `"ACME"`, without **Entity Resolution** (string normalization + embedding similarity candidate matching + master-data ID lookup like CRM `account_id`), your graph gets two disconnected nodes and **multi-hop queries silently miss the connection**!

---

## Practice Questions

### Q1. An engineer builds an automated KG extractor over 5,000 internal Confluence docs with zero `Literal` relation constraints. Two weeks later, the graph has 380 edge types (`USES`, `UTILIZES`, `LEVERAGES`, `RELIES_ON`, `BUILT_WITH`). Why does this break querying?
::: details Show Answer
Synonyms fragment graph structure across dozens of incompatible edge labels—writing a reliable query for *"What services depend on X?"* becomes impossible without enumerating hundreds of synonyms. **Enforce a tight `Literal[...]` ontology** during extraction and map synonyms at extraction time.
:::

### Q2. When should you model data in a **PostgreSQL relational DB** instead of adding a Knowledge Graph?
::: details Show Answer
Keep standard transactional data (`users`, `orders`, `invoices`) and fixed 1–2 join queries in **PostgreSQL**. Reach for a **Knowledge Graph** when queries involve **variable-length multi-hop traversals (`2–5` hops)**, sparse/heterogeneous schemas, dependency trees, fraud rings, or lineage graphs where SQL recursive CTEs get slow and brittle.
:::

---

**Next:** [5.7 Neo4j & Cypher →](/roadmap/phase-05-multimodal-and-knowledge-graphs/07-neo4j)
