# 4.9 RAG Evaluation (RAGAS & LLM-as-a-Judge)

## Why an FDE Needs This

**"It looked good on the 5 questions I tried during the demo"** is the fastest way to watch a RAG deployment fail in front of a customer. Without an automated evaluation suite, you cannot tell whether changing chunk size from `500` to `800`, turning on BM25, or switching models actually **improved accuracy or silently broke 20% of edge cases**.

---

## Core Topics Checklist

- **Golden Evaluation Dataset:** 50–100 curated `(question, expected_doc_ids, ground_truth_answer, permission_group)` triples—including **"unanswerable"** traps!
- **Retrieval Metrics (Deterministic):** **`Recall@K`**, **MRR (Mean Reciprocal Rank)**, Context Precision & Context Recall
- **Generation Metrics (RAGAS / LLM-as-a-Judge):** **Faithfulness (Groundedness)** & **Answer Relevance**
- **Judge Calibration:** Mitigating LLM-judge biases (verbosity bias, position bias, self-preference) & enforcing pairwise criteria
- **CI Regression Gates:** Running offline evals cleanly before promoting prompt/chunking/model changes

---

## 1. Separate Retrieval Evaluation from Generation Evaluation

Always measure the **Retriever** and **Generator** independently (the **RAG Triad**):

```mermaid
flowchart TD
    Q["Question"] <-->|"Answer Relevance\n(Addresses question?)"| A["Generated Answer"]
    Q <-->|"Context Recall / Recall@K\n(Found right chunks?)"| C["Retrieved Context"]
    C <-->|"Faithfulness / Groundedness\n(No unsupported claims?)"| A
```

| Metric | What It Measures | How Computed | Target Failure Caught |
| :--- | :--- | :--- | :--- |
| **`Recall@K`** | Did the known right `doc_id`/`chunk_id` appear in Top-K? | **Deterministic Python** (zero LLM cost!) | Bad embeddings, broken OCR, missing BM25 hybrid search |
| **Context Precision** | Are relevant chunks ranked at positions `#1–#2` rather than buried at `#9`? | Deterministic / Judge | Missing or weak Cross-Encoder reranker |
| **Faithfulness (Groundedness)** | Is every claim in the answer supported *solely* by retrieved context? | **RAGAS / LLM-as-a-Judge** (extract claims -> NLI check vs. context) | Hallucinations sneaking past retrieved text |
| **Answer Relevance** | Does the final reply actually answer what the user asked (including proper abstention on unanswerables)? | **RAGAS / LLM-as-a-Judge** | Off-topic rambling or false refusals |

---

## 2. Deterministic Retrieval Eval in Python (Zero LLM Cost)

Run `Recall@K` and `MRR` on every chunking or search change in **2 seconds for \$0**:

```python
def evaluate_retrieval(eval_cases: list[dict], search_fn, k: int = 5) -> dict[str, float]:
    """eval_cases item: {'query': str, 'expected_doc_ids': set[str]}"""
    hits = 0
    mrr_sum = 0.0

    for case in eval_cases:
        retrieved_doc_ids = [r["doc_id"] for r in search_fn(case["query"], top_k=k)]
        expected = case["expected_doc_ids"]

        if any(doc_id in expected for doc_id in retrieved_doc_ids):
            hits += 1
        for rank, doc_id in enumerate(retrieved_doc_ids, start=1):
            if doc_id in expected:
                mrr_sum += 1.0 / rank
                break

    total = len(eval_cases)
    return {
        f"recall@{k}": round(hits / total, 4),
        f"mrr@{k}": round(mrr_sum / total, 4),
    }
```

---

## 3. Production RAGAS / LLM-as-a-Judge Best Practices

When running **RAGAS** or custom Pydantic LLM judges for Faithfulness & Answer Correctness:
1. **Include 15%–20% "Abstain / Out-of-Scope" Cases:** Verify the system actually says *"Insufficient context"* instead of hallucinating answers to questions whose facts do not exist in the corpus.
2. **Use Stronger / Separate Judge Models + Explicit Rubrics:** Score **claim-by-claim binary verdicts** (`supported: true/false`) instead of vague 1–5 integer scales, and use `gpt-4o` (with `temperature=0.0`) to judge `gpt-4o-mini` outputs.
3. **Track Metrics Across Versions:** Commit golden dataset updates in Git and log `(git_sha, prompt_version, chunk_size, recall@5, faithfulness, p95_latency_ms)` in CI or **Langfuse** (Phase 9) before deploying!

---

## Practice Questions

### Q1. Your RAG system achieves `96% Faithfulness` in RAGAS, yet customer satisfaction is terrible because 40% of answers say *"I couldn't find that information"* when the answer actually exists in Confluence. Which metric exposes this?
::: details Show Answer
**`Recall@K` / Context Recall** (and **Answer Relevance**). High *Faithfulness* only proves the LLM didn't make things up given empty/weak chunks—it says nothing about whether the **Retriever** actually found the right Confluence chunks in the first place!
:::

### Q2. Why should you run deterministic `Recall@K` *before* spending money on full LLM-as-a-Judge RAGAS runs while iterating on chunk size and BM25 weights?
::: details Show Answer
Chunking and search tuning affect **retrieval**, not generation—computing `Recall@K` and `MRR@K` against known `expected_doc_ids` takes milliseconds and costs `$0` in LLM calls, letting you run rapid parameter sweeps before spending judge tokens on full end-to-end RAGAS scoring.
:::

---

**Next:** [Phase 4 Overview & Checkpoint Project →](/roadmap/phase-04-rag/) | [Phase 5 — Multimodal AI & Knowledge Graphs →](/roadmap/phase-05-multimodal-and-knowledge-graphs/)
