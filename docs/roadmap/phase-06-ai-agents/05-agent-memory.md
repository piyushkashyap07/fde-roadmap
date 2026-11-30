# 6.5 Agent Memory

## Why an FDE Needs This

Stateless bots force users to repeat context every conversation; poorly designed "infinite memory" agents pull stale, contradictory, or cross-tenant facts into the prompt and hallucinate wildly. Designing **Agent Memory** deliberately—splitting **Short-Term (Thread/Session)** vs. **Long-Term (User/Tenant)** memory with clear retention and ACL boundaries—keeps agents personal, fast, and safe.

---

## Core Topics Checklist

- **Short-Term (Working) Memory:** Current thread `State` + recent conversation messages persisted in Checkpointer/PostgreSQL, bounded by `trim` / compaction
- **Long-Term Memory Categories:**
  - **Semantic Memory:** Persistent facts & preferences (*"Client prefers APA tables, uses Azure East US"*)
  - **Episodic Memory:** Summaries of past successful trajectories or resolved incidents (*"Last time `ERR_409` happened on tenant X, re-syncing OAuth fixed it"*)
  - **Procedural Memory:** Evolving validated prompt instructions / playbooks
- **Storage & Retrieval:** PostgreSQL `JSONB` + `pgvector` (`namespace=(tenant_id, user_id)`), hybrid search, **TTL & right-to-be-forgotten deletes**

---

## 1. Memory Architecture Split

```mermaid
flowchart LR
    Turn["New User Turn"] --> ST["Short-Term Thread State\n(Last K Turns + Running Summary)\nKeyed by thread_id"]
    Turn --> LT["Long-Term Memory Store\n(Facts + Past Incidents)\nScoped to (tenant_id, user_id)"]
    ST --> Prompt["Context Builder\n(Strict Token Budget)"]
    LT --> Prompt
```

| Memory Type | Scope Key | Lifetime | Stored Where |
| :--- | :--- | :--- | :--- |
| **Short-Term Thread State** | `(tenant_id, thread_id)` | Current task / session | LangGraph `PostgresSaver` + `messages` table |
| **Long-Term User Profile / Facts** | `(tenant_id, user_id)` | Weeks / Months (with TTL / user edit UI) | PostgreSQL `JSONB` + `pgvector` |
| **Shared Org Playbooks** | `(tenant_id, allowed_groups)` | Persistent (versioned) | Document / Graph RAG store |

---

## 2. Production Guardrails for Long-Term Memory

1. **Scope Strictly by `(tenant_id, user_id)`:** Never write Employee A's private preferences or HR context into a shared org memory namespace!
2. **Avoid "Memory Poisoning":** If an agent stores an early wrong assumption (*"User's production DB is MySQL"*) as permanent memory when it was actually PostgreSQL, every future session starts broken. Require explicit confirmation or overwrite/upserts keyed by fact slot (`db_engine = "postgresql"`), and let users inspect & delete stored memories.
3. **Cap Memory Injection Tokens:** Pull only top-3–5 relevant memories (`<= 500` tokens) per turn—never dump 50 memories unconditionally into every system prompt.

---

## Practice Questions

### Q1. An AI coding/ops assistant keeps recommending AWS CLI commands to an Azure-only client because 3 weeks ago a test query mentioned S3—and the memory extractor saved `"cloud: AWS"` forever. How do you prevent stale/poisoned long-term memory?
::: details Show Answer
Model structured fact memories as **upsertable slots with `updated_at` timestamps and confidence/provenance** rather than append-only text logs, separate **verified org config** from casual user mentions, and provide an explicit memory view/reset option.
:::

### Q2. Why keep **Short-Term Session Compaction** separate from **Long-Term Memory**?
::: details Show Answer
Short-term compaction summarizes ephemeral steps for *one specific task* (which variables/files you just checked today) and can be discarded cleanly when the ticket closes; long-term memory retains durable cross-session facts strictly scoped by user/tenant permissions.
:::

---

**Next:** [6.6 Multi-Agent Systems →](/roadmap/phase-06-ai-agents/06-multi-agent-systems)
