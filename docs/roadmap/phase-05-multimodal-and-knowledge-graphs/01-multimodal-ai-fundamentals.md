# 5.1 Multimodal AI Fundamentals

## Why an FDE Needs This

Enterprise knowledge does not live inside clean `.txt` files—it sits in scanned invoices, financial PDF charts, architecture diagrams, Zoom call recordings, screen captures, and security footage. Relying solely on plain-text pipelines means **throwing away 40%–60% of high-value business information**. Multimodal AI lets one pipeline reason seamlessly across text, images, audio, and video.

---

## Core Topics Checklist

- **Modalities & Unified Spaces:** Text, images, audio, and video inputs inside modern Foundation Models
- **Vision-Language Models (VLMs):** Image patch embeddings + cross-attention inside models like `GPT-4o`, `Claude Sonnet`, `Gemini`, and open-weights `Qwen2.5-VL`
- **Two Architectural Patterns:** **Convert-to-Text** (VLM captions/OCR at ingestion time -> standard RAG) vs. **Native Multimodal Retrieval** (page-image embeddings / ColPali / direct VLM query)
- **Latency & Token Cost Reality:** Image tile token pricing, resizing strategies, and when specialist OCR beats calling a frontier VLM on 10,000 pages

---

## 1. Two Enterprise Multimodal Architectures

```mermaid
flowchart TD
    PDF["Mixed PDF / Slides / Scans"] --> Split{"How visual are\nthe documents?"}
    Split -- "Mostly text + some charts" --> Conv["Convert-to-Text at Ingestion\n(OCR + VLM Chart Summaries -> Markdown)"]
    Conv --> RAG["Standard Hybrid RAG\n(Fast & Cheap Queries)"]
    Split -- "Dense diagrams / UI / CAD" --> Native["Page Images + Multimodal Index\n(Pass Top-K Page Images to VLM at Query)"]
```

| Pattern | Ingestion Cost | Query Cost & Speed | Best Fit |
| :--- | :--- | :--- | :--- |
| **Convert-to-Text + Captioning** | Medium (1× per page) | **Fast & Cheap** (pure text tokens) | Corporate PDFs, contracts, annual reports with embedded charts |
| **Native Image Retrieval** *(ColPali / VLM)* | Low (embed page PNGs directly) | Higher (image tokens per query) | Slide decks, wireframes, architectural blueprints, scan-heavy manuals |

---

## 2. How Image Token Pricing Works (Watch Resolution!)

VLMs slice high-resolution images into fixed patches/tiles (e.g., `512×512` pixel tiles + base token cost):
- Passing a 4K (`3840×2160`) screenshot verbatim can burn **1,000–2,000+ input tokens per image** without improving accuracy!
- Use **`detail="low"`** for coarse classification/thumbnail routing (~`85` tokens), and reserve **`detail="high"`** resized cleanly (`max_dim=1500px`) for dense small-font charts, receipts, and tables.

---

## Practice Questions

### Q1. A manufacturing client wants Q&A over 10,000 pages of machine maintenance manuals packed with schematic diagrams and annotated photos. Why does standard `pypdf` RAG fail, and what hybrid approach balances accuracy and cost?
::: details Show Answer
Plain text extractors miss labels and arrows embedded inside schematic PNGs. At ingestion, render PDF pages with diagrams via **VLM structured captioning** (describing every part ID, flow arrow, and chart values in Markdown) alongside extracted text—and optionally store the rendered page PNG URL so `gpt-4o` inspects the raw image only when a query specifically hits a diagram chunk!
:::

### Q2. Why convert spoken Zoom recordings and PDF charts into text/Markdown *once during ingestion* instead of sending raw audio and images to a multimodal model on every user question?
::: details Show Answer
Sending raw audio/video/multi-page images on every query multiplies token bills and adds seconds to TTFT. Converting modalities into rich searchable text + metadata once at ingestion lets Hybrid Search (BM25 + vector) find exact spans in milliseconds while reserving expensive VLM inference only for ambiguous visual follow-ups.
:::

---

**Next:** [5.2 Image Understanding →](/roadmap/phase-05-multimodal-and-knowledge-graphs/02-image-understanding)
