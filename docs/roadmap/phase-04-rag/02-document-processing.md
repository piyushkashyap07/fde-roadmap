# 4.2 Document Processing

## Why an FDE Needs This

**"Garbage in, garbage out."** If your PDF extractor turns a multi-column financial table into scrambled single-line gibberish or misses scanned pages altogether, no frontier LLM or reranker can rescue the answer downstream. Document processing is where real enterprise RAG accuracy is won or lost.

---

## Core Topics Checklist

- **Source Formats:** PDF (digital vs. scanned), DOCX, Markdown, HTML (stripping nav/boilerplate), CSV/Excel spreadsheets
- **Layout-Aware PDF Extraction:** Going beyond `pypdf` using **`PyMuPDF` (`fitz`)**, **`pdfplumber`**, **`Docling`**, or **Azure AI Document Intelligence**
- **Scanned Docs & OCR:** Detecting image-only PDFs (`len(extracted_text) < threshold`), Tesseract / Azure Document Intelligence / VLM OCR
- **Metadata Extraction:** Preserving `source_url`, `page_number`, `section_title`, `updated_at`, and **`allowed_groups` (ACLs)** on every extracted block

---

## 1. Choosing the Right Extractor per Document Type

| Format / Complexity | Recommended Tooling | Why |
| :--- | :--- | :--- |
| Clean digital PDF (single column) | `pymupdf` (`fitz`) or `pymupdf4llm` | Fast, preserves reading order & Markdown headings |
| Complex multi-column PDFs & tables | **Docling** / **Azure AI Document Intelligence** / `pdfplumber` | Reconstructs tables into clean Markdown/HTML rows instead of scrambling cells |
| Scanned image PDFs / handwritten forms | **Azure Document Intelligence** / Vision LLM (`gpt-4o`) / Tesseract | Plain PDF text readers return `""` on scanned images! |
| DOCX / PPTX / HTML | `python-docx`, `python-pptx`, `trafilatura` / `beautifulsoup4` | Extracts body structure while stripping navbars, footers, and CSS noise |
| Structured CSV / XLSX | `pandas` / `openpyxl` -> convert rows or SQL directly | Tabular numbers belong in **SQL/Text-to-SQL**, not broken up into tiny vector chunks! |

---

## 2. Preserving Page Numbers, Headings & ACL Metadata (`PyMuPDF`)

Never concatenate an entire 80-page PDF into one flat string—**you immediately lose exact page citations (`p. 14`)**:

```python
from dataclasses import dataclass
import fitz  # PyMuPDF


@dataclass
class ExtractedPage:
    doc_id: str
    page_number: int
    text: str
    needs_ocr: bool
    metadata: dict


def extract_pdf_pages(path: str, doc_id: str, acl_groups: list[str]) -> list[ExtractedPage]:
    pages: list[ExtractedPage] = []
    with fitz.open(path) as pdf:
        for idx, page in enumerate(pdf, start=1):
            text = page.get_text("text").strip()
            pages.append(
                ExtractedPage(
                    doc_id=doc_id,
                    page_number=idx,
                    text=text,
                    needs_ocr=len(text) < 40,  # Flag scanned/image pages for OCR fallback
                    metadata={
                        "source": path,
                        "page": idx,
                        "allowed_groups": acl_groups,
                    },
                )
            )
    return pages
```

---

## 3. Handling Tables & Boilerplate Noise

- **Markdown Table Preservation:** Models understand `| Metric | Q3 | Q4 |` Markdown tables vastly better than whitespace-separated lines. Use `Docling` or Azure Document Intelligence `Layout` model (`output_content_format="markdown"`) on table-heavy financial/legal docs.
- **Strip Repetitive Headers/Footers:** Boilerplate like `"CONFIDENTIAL — ACME CORP PAGE 4 OF 90"` repeated on every page pollutes chunk embeddings and wastes tokens—deduplicate repeated top/bottom lines across pages before chunking.

---

## Practice Questions

### Q1. A client uploads 500 scanned insurance claims as `.pdf` files. Your `pypdf` pipeline finishes in 2 seconds with zero errors, yet RAG returns zero hits for any claim query. Why?
::: details Show Answer
Scanned PDFs contain **embedded JPEG/PNG page images** rather than selectable Unicode text streams—so text extractors return empty strings `""` silently! Detect low-character pages (`len(text) < 40`) and route them through **OCR (Azure AI Document Intelligence / Tesseract / Vision LLM)**.
:::

### Q2. A client wants Q&A over a 50,000-row Excel sales ledger (*"What was total Q3 revenue in Germany?"*). Should you chunk the Excel rows into a vector database?
::: details Show Answer
**No.** Chunking numeric spreadsheets into top-5 vector retrieval cannot run `SUM()`, `COUNT()`, or `GROUP BY` reliably—it will miss 49,995 rows! Load tabular spreadsheets into **PostgreSQL / DuckDB / DataFrames** and answer aggregations deterministically via SQL or Python.
:::

---

**Next:** [4.3 Chunking Strategies →](/roadmap/phase-04-rag/03-chunking)
