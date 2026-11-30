# 4.7 RAG Pipelines & Citations

## Why an FDE Needs This

Enterprise legal, healthcare, and financial users **will not trust an AI answer unless they can click a citation and verify the exact source paragraph**. Production RAG pipelines combine ingestion, hybrid retrieval, grounded generation with strict `[source_id]` citations, explicit abstention when evidence is missing, and modular trace logging so engineers can tell within 10 seconds whether a failure happened in **retrieval** or **generation**.

---

## Core Topics Checklist

- **End-to-End Pipeline Contracts:** Typed Pydantic models for `RetrievedChunk`, `Citation`, and `RAGResponse`
- **Strict Grounding & Abstention:** Requiring verifiable `[chunk_id]` tags per factual claim + returning `"Not found in authorized documents"` on empty/low-relevance hits
- **Post-Generation Citation Validation:** Verifying cited IDs actually exist in the retrieved set before rendering links to users
- **Debugging Split (Retrieval vs. Generation):** Logging retrieved IDs & rerank scores on every turn

---

## 1. Typed RAG Response with Verifiable Citations

Use **Structured Outputs (3.5)** so the UI renders clickable source cards reliably instead of regex-scraping `[1]` out of prose:

```python
from pydantic import BaseModel, Field


class RetrievedChunk(BaseModel):
    chunk_id: str
    doc_title: str
    page: int
    url: str
    text: str
    rerank_score: float


class CitedAnswer(BaseModel):
    answer: str = Field(..., description="Answer using ONLY provided chunks, citing [chunk_id] inline")
    cited_chunk_ids: list[str]
    sufficient_context: bool
```

### Grounded Generation + Verification Guard

```python
async def answer_with_citations(llm_client, query: str, chunks: list[RetrievedChunk]) -> dict:
    # 1. Early abstention: never force the LLM to answer from weak/empty retrieval
    strong_chunks = [c for c in chunks if c.rerank_score >= 0.25]
    if not strong_chunks:
        return {
            "answer": "I could not find supporting evidence in the documents you have access to.",
            "citations": [],
        }

    context_xml = "\n".join(
        f'<source id="{c.chunk_id}" title="{c.doc_title}" page="{c.page}">{c.text}</source>'
        for c in strong_chunks
    )

    resp = await llm_client.beta.chat.completions.parse(
        model="gpt-4o",
        temperature=0.0,
        messages=[
            {
                "role": "system",
                "content": (
                    "Answer strictly from <source> blocks. If missing, set sufficient_context=false. "
                    "Only cite exact source id values."
                ),
            },
            {"role": "user", "content": f"<sources>\n{context_xml}\n</sources>\n\nQuestion: {query}"},
        ],
        response_format=CitedAnswer,
    )
    parsed: CitedAnswer = resp.choices[0].message.parsed

    # 2. Verify cited IDs actually came from strong_chunks (block hallucinated citations!)
    by_id = {c.chunk_id: c for c in strong_chunks}
    verified_sources = [by_id[cid].model_dump(exclude={"text"}) for cid in parsed.cited_chunk_ids if cid in by_id]

    return {
        "answer": parsed.answer,
        "sufficient_context": parsed.sufficient_context,
        "citations": verified_sources,
    }
```

---

## 2. How FDEs Debug Bad RAG Answers in 30 Seconds

Whenever a user flags a bad RAG reply, **never guess and edit the system prompt first!** Inspect the trace in order:

1. **Check Retrieved Chunks first:** Did the right chunk appear in Top-20 Hybrid Search?
   - **No -> Retrieval / Ingestion Bug:** Check OCR quality, chunk overlap, ACL filter mismatch, or missing BM25 keyword match.
   - **Yes, in Top-20, dropped before Top-5 -> Reranker / K Bug:** Raise pre-rerank pool or tune reranker threshold.
2. **Right Chunk WAS in Top-5, but Answer Was Wrong -> Generation Bug:** Tighten prompt grounding instructions, lower `temperature=0.0`, upgrade synthesis model, or highlight contradictory chunks across outdated docs.

---

## Practice Questions

### Q1. A user asks *"What is our parental leave policy in Brazil?"* and gets a confident answer mixing up US policy rules—without realizing the Brazil policy wasn't in the knowledge base. What safeguard prevented this?
::: details Show Answer
**Reranker score thresholding + explicit abstention (`sufficient_context=false`)**. Without a relevance threshold or strict `"say insufficient_context if missing"` rule, passing top-5 loosely related US chunks pressures the LLM into stretching US policy to answer the Brazil question.
:::

### Q2. Why verify `cid in by_id` in Python after the LLM returns `cited_chunk_ids`?
::: details Show Answer
Even with structured JSON schemas, LLMs occasionally hallucinate plausible-looking IDs (e.g., citing `"chunk_99"` when only `"chunk_12"` and `"chunk_14"` were provided). Checking membership against the exact `strong_chunks` lookup map guarantees every clickable citation link resolves to a real permitted document.
:::

---

**Next:** [4.8 Advanced RAG →](/roadmap/phase-04-rag/08-advanced-rag)
