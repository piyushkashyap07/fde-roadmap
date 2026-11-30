# 5.7 Neo4j & Cypher

## Why an FDE Needs This

**Neo4j** is the industry-standard Labeled Property Graph database. While SQL requires expensive index joins at runtime to hop across `M:N` relationship tables, Neo4j stores **index-free adjacency**—each node directly tracks pointers to its connected neighbors, making 3-to-5-hop traversals milliseconds fast regardless of total graph size.

---

## Core Topics Checklist

- **Property Graph Model:** Nodes (`:Label {props}`), directed typed Relationships (`[:REL {props}]`), Constraints & Indexes
- **Cypher Query Essentials:** `MATCH`, `WHERE`, `CREATE` vs. **`MERGE`** (idempotent upserts!), variable-length paths (`-[:DEPENDS_ON*1..4]->`), `RETURN`
- **Python Integration:** Official `neo4j` driver (`GraphDatabase.driver`), managed transactions, and **parameterized queries (`$param`)** to prevent Cypher injection
- **Performance Guardrails:** Adding uniqueness constraints before running bulk `MERGE`s, bounding variable-length hops (`*1..4`, never unbounded `*`)

---

## 1. Essential Cypher Queries (Idempotent Upserts & Multi-Hop)

Always create **uniqueness constraints first**—they guarantee no duplicate nodes *and* build an index so `MERGE` stays fast (`O(1)`/`O(log n)` instead of scanning all nodes):

```cypher
// 1. Enforce unique entity keys (creates backing index automatically)
CREATE CONSTRAINT service_name_unique IF NOT EXISTS
FOR (s:Service) REQUIRE s.name IS UNIQUE;

CREATE CONSTRAINT region_name_unique IF NOT EXISTS
FOR (r:CloudRegion) REQUIRE r.name IS UNIQUE;

// 2. Idempotent upsert (creates only if missing)
MERGE (api:Service {name: $service_name})
ON CREATE SET api.tier = $tier, api.created_at = datetime()
ON MATCH  SET api.tier = $tier;

MERGE (reg:CloudRegion {name: $region_name})
MERGE (api)-[e:RUNS_ON]->(reg)
SET e.updated_at = datetime();

// 3. Multi-hop blast-radius query (bounded to 1..4 hops!)
MATCH path = (upstream:Service)-[:DEPENDS_ON*1..4]->(failing:Service {name: $failed_service})
RETURN upstream.name AS affected_service, length(path) AS hops
ORDER BY hops ASC;
```

---

## 2. Parameterized Python `neo4j` Driver Pattern

Never concatenate LLM-extracted strings directly into Cypher (`"MATCH (n:Service) WHERE n.name = '" + user_input + "'"`)—an attacker can inject `' OR 1=1 WITH n DETACH DELETE n //`! Always pass `$parameters`:

```python
from neo4j import GraphDatabase

driver = GraphDatabase.driver("bolt://localhost:7687", auth=("neo4j", "password"))


def get_blast_radius(failed_service: str, tenant_id: str) -> list[dict]:
    query = """
    MATCH (upstream:Service {tenant_id: $tenant_id})-[:DEPENDS_ON*1..4]->(target:Service {name: $name, tenant_id: $tenant_id})
    RETURN DISTINCT upstream.name AS service
    """
    with driver.session() as session:
        records = session.run(query, name=failed_service, tenant_id=tenant_id)
        return [record.data() for record in records]
```

---

## Practice Questions

### Q1. An ingestion job runs 50,000 `MERGE (s:Service {name: $name})` statements and takes 12 minutes, climbing slower every minute. What 1-statement fix reduces it to seconds?
::: details Show Answer
A missing **index / uniqueness constraint** on `:Service(name)`! Without an index, every single `MERGE` performs a full label scan over every existing `:Service` node (`O(N^2)` total). Adding `CREATE CONSTRAINT FOR (s:Service) REQUIRE s.name IS UNIQUE` makes each `MERGE` fast `O(1)`/`O(log n)`.
:::

### Q2. Why should Cypher path queries always specify a tight upper bound (`*1..4`) instead of unbounded `-[:DEPENDS_ON*]->`?
::: details Show Answer
In cyclic or densely connected enterprise graphs, an unbounded `*` traversal explodes combinatorially across millions of paths, spiking JVM memory and causing database query timeouts. Always set an explicit hop ceiling (`*1..3` or `*1..4`) and filter by `tenant_id`.
:::

---

**Next:** [5.8 GraphRAG →](/roadmap/phase-05-multimodal-and-knowledge-graphs/08-graphrag)
