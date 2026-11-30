# 4.3 Chunking Strategies

## Why an FDE Needs This

Retrieval matches at the **chunk level**. If chunks are **too small (100 tokens)**, you lose surrounding context ("The fee is waived if..." without knowing *which* plan). If chunks are **too large (2,000 tokens)**, a single chunk blends three unrelated topics, diluting its embedding vector and bloating LLM prompt tokens. Clean chunking preserves semantic boundaries **and** enriches each chunk with structural context.

---

## Core Topics Checklist

- **Fixed-Size Token Chunking:** Sliding window + overlap (`500` tokens, `50–100` overlap)
- **Recursive Character / Structure Splitting:** Splitting hierarchically on `\n## ` -> `\n\n` -> `\n` -> `. `
- **Document-Specific / Semantic Chunking:** Markdown/HTML header trees, code AST splitters, embedding-similarity breakpoint splitting
- **Contextual Enrichment:** Prepending document title + section breadcrumbs (`[HR Handbook > Leave Policy > Sick Days]`) inside every chunk before embedding

---

## 1. Comparing Chunking Strategies

| Strategy | How It Works | Best Used For | Trade-Off |
| :--- | :--- | :--- | :--- |
| **Recursive Splitting** *(Default Baseline)* | Tries splitting on headings/paragraphs first, only falling back to sentences/words when oversized | General PDFs, wikis, Slack threads | Easy & fast; can still break across logical thoughts occasionally |
| **Markdown / Header Splitting** | Splits on `#` / `##` / `###` hierarchy and attaches heading metadata | Clean Markdown docs, API docs, `Docling` / OCR Markdown outputs | Best semantic boundaries when docs have headings |
| **Semantic Chunking** | Embeds consecutive sentences and splits where cosine similarity drops sharply | Unstructured transcripts, messy essays lacking headings | Higher ingestion compute/latency |
| **Parent–Child (Small-to-Big)** | Embeds small `200`-token child chunks for sharp search, returns `800`-token parent section to LLM | Legal policies, SOPs needing full surrounding rules | Slightly more DB schema modeling |

---

## 2. Production Rule: Add Contextual Headers Before Embedding

Imagine Chunk `#42` reads: *"Requests must be submitted 14 days in advance via Workday."* Without context, neither an embedding model nor a human knows whether that rule is about **PTO**, **Travel Expenses**, or **Hardware Procurement**!

**Contextual Header Prefix Pattern:**

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter


def chunk_markdown_section(
    doc_title: str,
    section_path: str,
    text: str,
    page: int,
    chunk_size: int = 800,
    chunk_overlap: int = 120,
) -> list[dict]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n## ", "\n### ", "\n\n", "\n", ". ", " "],
    )
    chunks = splitter.split_text(text)
    enriched = []
    for idx, body in enumerate(chunks):
        # Prepend breadcrumb directly into embedded text so retrieval sees topic context
        contextual_text = f"Document: {doc_title}\nSection: {section_path}\n\n{body}"
        enriched.append(
            {
                "chunk_index": idx,
                "text": contextual_text,
                "page": page,
                "section": section_path,
            }
        )
    return enriched
```

---

## 3. Starting Defaults & Tuning

- **Solid Initial Baseline:** `400–600` tokens (`~1,500–2,400` characters) with **`10%–15%` overlap** so sentences split on edges still appear intact in one neighbor chunk.
- **Factoid Q&A (short factual lookups):** Smaller chunks (`250–350` tokens) raise retrieval precision.
- **Analytical / Policy Reasoning:** Larger chunks (`600–900` tokens) or **Parent–Child retrieval** prevent truncated rules.
- **Always validate empirically** using **Context Recall & Context Precision (Module 4.9)** rather than guessing chunk sizes blindly!

---

## Practice Questions

### Q1. Why add `overlap` (`10%–15%`) between adjacent chunks, and what happens if you set overlap too huge (e.g., `50%`)?
::: details Show Answer
Overlap prevents a key answer sitting right across a chunk boundary from being cut in half. Setting overlap to `50%` doubles your vector storage, doubles embedding cost, and causes Top-5 retrieval to waste slots returning near-duplicate text of the exact same paragraph!
:::

### Q2. A legal RAG system retrieves Chunk #19 containing `"Exception: Not applicable to Tier-1 vendors"`, missing the `"Section 4.2 Liability Cap"` title 2 paragraphs above. What simple ingestion fix solves this permanently?
::: details Show Answer
Attach **structural breadcrumbs / contextual headers** (`Document: Master Services Agreement | Section: 4.2 Liability Cap`) to every chunk before generating its embedding, or store small child chunks linked to a broader parent section ID.
:::

---

**Next:** [4.4 Embeddings →](/roadmap/phase-04-rag/04-embeddings)
