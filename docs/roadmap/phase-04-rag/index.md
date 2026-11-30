# Phase 4 — RAG (Retrieval-Augmented Generation)

**Goal:** Build production AI systems that answer questions accurately from private enterprise knowledge with verifiable citations.

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **4.1** | **RAG Fundamentals** (why RAG, architecture, RAG vs. fine-tuning vs. long context, limitations) | **Live** | [Open 4.1 →](/roadmap/phase-04-rag/01-rag-fundamentals) |
| **4.2** | **Document Processing** (PDF/DOCX/HTML/CSV, `PyMuPDF`, `Docling` tables, OCR, page & ACL metadata) | **Live** | [Open 4.2 →](/roadmap/phase-04-rag/02-document-processing) |
| **4.3** | **Chunking Strategies** (recursive, header/markdown, semantic, overlap, contextual headers) | **Live** | [Open 4.3 →](/roadmap/phase-04-rag/03-chunking) |
| **4.4** | **Embeddings** (cosine vs. dot product, dimensions, Matryoshka, RAM math, exact-ID limits) | **Live** | [Open 4.4 →](/roadmap/phase-04-rag/04-embeddings) |
| **4.5** | **Vector Databases** (**PostgreSQL + `pgvector`** & **Qdrant**, HNSW, pre-filtered ACLs, updates/deletes) | **Live** | [Open 4.5 →](/roadmap/phase-04-rag/05-vector-databases) |
| **4.6** | **Retrieval Techniques** (BM25 + dense hybrid search, RRF, query rewriting, cross-encoder reranking) | **Live** | [Open 4.6 →](/roadmap/phase-04-rag/06-retrieval-techniques) |
| **4.7** | **RAG Pipelines & Citations** (typed citations, abstention, citation validation, retrieval vs. generation debugging) | **Live** | [Open 4.7 →](/roadmap/phase-04-rag/07-rag-pipelines) |
| **4.8** | **Advanced RAG** (self-query filters, sub-query decomposition, CRAG, agentic/GraphRAG/multimodal previews) | **Live** | [Open 4.8 →](/roadmap/phase-04-rag/08-advanced-rag) |
| **4.9** | **RAG Evaluation** (golden datasets, `Recall@K`, MRR, Faithfulness, Answer Relevance, RAGAS, LLM-as-a-judge) | **Live** | [Open 4.9 →](/roadmap/phase-04-rag/09-rag-evaluation) |

---

## Phase 4 Checkpoint Project

> **Build a Multi-PDF Knowledge Assistant** supporting citations, hybrid search (BM25 + vector + reranking), metadata filtering, and an automated evaluation dataset.
