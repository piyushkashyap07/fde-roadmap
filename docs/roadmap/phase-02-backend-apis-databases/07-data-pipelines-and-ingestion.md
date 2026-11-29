# 2.7 Data Pipelines & Ingestion

## Why an FDE Needs This

Enterprise AI deployments fail most often at the **data ingestion boundary**—malformed CSV exports, huge JSONL dumps that OOM a worker, duplicate embeddings when a nightly job crashes halfway, or re-ingesting 500,000 unchanged Confluence pages every night instead of incremental deltas. Building clean, idempotent, observable Python pipelines solves this once and for all.

---

## Core Topics Checklist

- **Paradigms:** ETL vs. ELT, **Batch vs. Incremental ingestion** (high-water marks & content hashes)
- **Memory-Safe Extraction:** Streaming CSV, JSONL, and paginated APIs using Python generators (`yield`) + chunked batching
- **Validation & Quarantine:** Row-level **Pydantic validation**, normalization, and dead-letter queues (DLQ) so one corrupt row doesn't abort a 100k-row load
- **Idempotency & Deduplication:** `SHA-256` content hashing + PostgreSQL `ON CONFLICT DO UPDATE` upserts
- **Scheduling & Observability:** Cron / GitHub Actions / Azure Container Apps Jobs / Prefect, structured run metrics (`read`, `inserted`, `skipped`, `quarantined`)

---

## 1. Batch vs. Incremental Ingestion

- **Full Batch Reload:** Truncate/reload everything on a schedule. Only acceptable for small lookup tables (`< 50k` rows) where changes lack timestamps.
- **Incremental Sync (High-Water Mark):** Store the last successful `cursor` or `max(updated_at)` in PostgreSQL once a run succeeds, then fetch only `updated_at > last_synced_at` on the next run.
- **Content-Hash Change Detection:** Compute `hashlib.sha256(normalized_text.encode()).hexdigest()` per document—if a ticket's `updated_at` bumped because of a tag change without changing document text, **skip expensive LLM re-embedding!**

```mermaid
flowchart LR
    Src["CSV / JSONL / CRM API"] --> Stream["Generator Stream\n(O(1) RAM)"]
    Stream --> Val{"Pydantic\nValidation"}
    Val -- Invalid --> DLQ["Quarantine / Dead-Letter Log"]
    Val -- Valid --> Hash{"Content Hash\nChanged?"}
    Hash -- Unchanged --> Skip["Skip (No re-embedding cost)"]
    Hash -- New / Modified --> Batch["Batched Upsert (100-500 rows)\nPostgreSQL ON CONFLICT"]
```

---

## 2. Streaming Extraction + Pydantic Quarantine Pattern

Never wrap `list(csv.DictReader(...))` on multi-gigabyte customer exports or crash the entire job because row `#42,819` has a blank required field:

```python
import csv
import hashlib
from itertools import islice
from typing import Iterator
from pydantic import BaseModel, Field, ValidationError


class SupportRecord(BaseModel):
    external_id: str = Field(..., min_length=1)
    tenant_id: str = Field(..., min_length=1)
    body: str = Field(..., min_length=5)
    updated_at: str

    @property
    def content_hash(self) -> str:
        return hashlib.sha256(self.body.strip().encode("utf-8")).hexdigest()


def stream_csv_records(path: str) -> Iterator[dict[str, str]]:
    with open(path, mode="r", encoding="utf-8", newline="") as f:
        yield from csv.DictReader(f)


def batched(iterable, size: int = 200):
    it = iter(iterable)
    while chunk := list(islice(it, size)):
        yield chunk


def ingest_file(path: str) -> dict[str, int]:
    stats = {"valid": 0, "quarantined": 0, "batches": 0}
    valid_buffer: list[SupportRecord] = []

    for row_num, raw in enumerate(stream_csv_records(path), start=1):
        try:
            clean = SupportRecord.model_validate(raw)
            valid_buffer.append(clean)
            stats["valid"] += 1
        except ValidationError as err:
            stats["quarantined"] += 1
            # Write bad row + err.errors() to a dead_letter_records table or JSONL file
            print(f"Quarantined row {row_num}: {err.error_count()} validation error(s)")

        if len(valid_buffer) >= 200:
            # upsert_batch(valid_buffer)  -> PostgreSQL ON CONFLICT (tenant_id, external_id)
            valid_buffer.clear()
            stats["batches"] += 1

    if valid_buffer:
        # upsert_batch(valid_buffer)
        stats["batches"] += 1

    return stats
```

---

## 3. Making Pipelines Idempotent (Safe to Re-Run Anytime)

Every pipeline **will** crash halfway through at 3 AM due to a network blip or container preemption. Re-running the exact same job must produce the **exact same final database state** with zero duplicate rows:

1. **Deduplicate in-flight** using natural keys (`(tenant_id, external_id)`).
2. **Upsert (`ON CONFLICT (tenant_id, external_id) DO UPDATE`)** instead of blind `INSERT`.
3. **Commit the high-water mark checkpoint last**—only *after* the final batch commits cleanly (`>= last_seen_updated_at`, accepting slight overlap since upserts absorb duplicates safely).

---

## 4. Scheduling Options (Keep Complexity Proportional)

| Scale / Frequency | Right Tool | Why |
| :--- | :--- | :--- |
| Daily/hourly lightweight API syncs | **Azure Container Apps Jobs** / **Cron** / **GitHub Actions** | Zero orchestrator ops overhead; runs your containerized Python script on schedule |
| Event-driven updates | **Webhooks + Redis/Service Bus Queue** | Near real-time ingestion within seconds of source changes |
| Multi-step DAGs with dependencies, retries & backfills | **Prefect** / **Dagster** / **Airflow** | Visual lineage, per-task retries, parameterized historical backfills |

---

## Practice Questions

### Q1. An ingestion job crashes after loading 60,000 of 100,000 CRM tickets into PostgreSQL. When restarted, it inserts 60,000 duplicate tickets. What two fixes prevent this permanently?
::: details Show Answer
1. Add a **`UNIQUE (tenant_id, external_id)` constraint** on the destination table.
2. Replace plain `INSERT`s with batched **`INSERT ... ON CONFLICT (tenant_id, external_id) DO UPDATE`** upserts so re-running the pipeline updates existing records safely instead of duplicating them.
:::

### Q2. A RAG ingestion pipeline re-chunks and re-embeds 80,000 Help Center articles every night using OpenAI/Azure OpenAI embeddings, costing hundreds of dollars a week even though ~99% of articles didn't change. How do you cut costs by ~99%?
::: details Show Answer
Compute and store a **`content_hash` (SHA-256)** of each normalized article in PostgreSQL alongside its `external_id`. During each nightly sync, compare the incoming hash against the stored hash—only re-chunk and call the embedding API when the hash is new or modified!
:::

### Q3. Why is advancing the `last_synced_at` watermark *before* flushing the batch writes a dangerous bug?
::: details Show Answer
If the worker advances `last_synced_at` first and crashes mid-batch, the next run skips those failed records permanently (*silent data loss*). **Always persist the checkpoint only after the batch commits**—and overlap slightly if needed since upserts are idempotent.
:::

---

**Next:** [Phase 2 Overview & Checkpoint Project →](/roadmap/phase-02-backend-apis-databases/) | [Phase 3 — Classical ML & LLMs →](/roadmap/phase-03-ml-and-llm-engineering/)
