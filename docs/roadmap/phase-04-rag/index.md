# Phase 4 — RAG (Retrieval-Augmented Generation)

::: info Status: Coming Soon
Detailed walkthroughs, hybrid-search architectures, and RAGAS evaluation labs are coming soon.
:::

**Goal:** Build production AI systems that answer questions accurately from private enterprise knowledge with verifiable citations.

## Planned Modules

- **4.1 RAG Fundamentals:** Why RAG, architecture, retrieval vs. generation, RAG vs. fine-tuning, limitations.
- **4.2 Document Processing:** PDF, DOCX, TXT, CSV, HTML, Markdown ingestion; OCR & scanned PDFs; text & metadata extraction.
- **4.3 Chunking:** Fixed-size, paragraph, sentence, semantic, recursive chunking; overlap & chunk metadata.
- **4.4 Embeddings:** Vector representations, cosine similarity, embedding dimensions & storage.
- **4.5 Vector Databases:** Deep dive into one (**PostgreSQL + `pgvector`**, Chroma, Qdrant, Pinecone familiarity): indexing, Top-K, metadata filtering, updates/deletes.
- **4.6 Retrieval Techniques:** Semantic vs. keyword (BM25), hybrid search, query rewriting, multi-query, cross-encoder reranking, parent-child retrieval.
- **4.7 RAG Pipelines:** Ingestion, retrieval, generation, citation tracking, retrieval debugging.
- **4.8 Advanced RAG:** Agentic RAG, multi-step retrieval, self-query, GraphRAG, Multimodal RAG.
- **4.9 RAG Evaluation:** Ground-truth datasets, faithfulness, answer relevance, context precision/recall, RAGAS, LLM-as-a-judge, regression testing.

## Phase 4 Checkpoint Project

> **Build a Multi-PDF Knowledge Assistant** supporting citations, hybrid search (BM25 + vector + reranking), metadata filtering, and an automated evaluation dataset.
