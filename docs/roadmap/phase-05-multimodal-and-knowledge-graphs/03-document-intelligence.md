# 5.3 Document Intelligence

## Why an FDE Needs This

Enterprise back-office automation revolves around **messy documents**: scanned invoices, tax forms (`W-2`, `GST`), bank statements, medical claims, and 100-page contracts with merged cells, checkboxes, stamps, and rotated pages. Dedicated **Layout & Document Intelligence engines** extract structure, tables, reading order, and word confidence scores far more reliably and cheaply than raw OCR or sending every page to a giant VLM.

---

## Core Topics Checklist

- **Beyond Raw OCR:** Why plain Tesseract garbles multi-column layouts and merged tables
- **Modern Layout Engines:** **Azure AI Document Intelligence** (`prebuilt-layout`, `prebuilt-invoice`, Markdown export) & open-source **Docling** / **PaddleOCR**
- **Hybrid Docling/ADI + LLM Pipeline:** Use layout engine for exact OCR, bounding boxes, and Markdown tables -> pass structured Markdown + Pydantic schema to `gpt-4o-mini` for domain reasoning
- **Human-in-the-Loop (HITL) Confidence Routing:** Using field confidence scores (`< 0.85`) and math checks (`subtotal + tax == total`) to auto-route exceptions to reviewers

---

## 1. The Production Invoice / Form Pipeline

```mermaid
flowchart LR
    File["Scanned PDF / Receipt"] --> ADI["Layout & OCR Engine\n(Azure Document Intelligence / Docling)"]
    ADI --> MD["Clean Markdown + Tables\n+ Word Confidence Scores"]
    MD --> LLM["LLM + Pydantic Extractor\n(Verify Line Items & Rules)"]
    LLM --> Check{"Confidence >= 0.85\nand Math Valid?"}
    Check -- Yes --> ERP["Auto-Post to ERP / Postgres"]
    Check -- No --> Review["Human Review Queue (HITL)"]
```

---

## 2. Azure AI Document Intelligence (`prebuilt-layout` -> Markdown)

```python
import os
from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import DocumentContentFormat
from azure.core.credentials import AzureKeyCredential

client = DocumentIntelligenceClient(
    endpoint=os.environ["AZURE_DOC_INTEL_ENDPOINT"],
    credential=AzureKeyCredential(os.environ["AZURE_DOC_INTEL_KEY"]),
)


def extract_layout_markdown(pdf_bytes: bytes) -> dict:
    poller = client.begin_analyze_document(
        "prebuilt-layout",
        body=pdf_bytes,
        output_content_format=DocumentContentFormat.MARKDOWN,
    )
    result = poller.result()
    return {
        "markdown": result.content,
        "page_count": len(result.pages or []),
        "table_count": len(result.tables or []),
    }
```

### Why Combining Layout Engine + LLM Beats Either Alone

- **Layout Engine alone (`prebuilt-invoice`):** Gives pixel-accurate OCR, table spans, and per-field confidence—but rigid prebuilt schemas miss custom client business rules (*"Map vendor line item to our internal GL cost center code"*).
- **Layout Engine -> Markdown -> LLM + Pydantic:** Gives **both** pixel-accurate OCR/tables (no VLM hallucinating digit `'8'` vs `'3'` on tiny text) **and** flexible business normalization validated by Pydantic!

---

## Practice Questions

### Q1. A client processes 50,000 multi-page invoices/month and wants strict `100%` accuracy before booking payments into SAP. Should an LLM write directly to SAP unverified?
::: details Show Answer
**No.** Always implement **tiered confidence + deterministic verification**: verify math invariants (`sum(line_items) == subtotal`, `subtotal + tax == total`), check OCR/field confidence thresholds (`>= 0.85`), match vendor IDs against SAP master data, and route mismatches to a lightweight **Human-in-the-Loop review queue** rather than auto-posting low-confidence extractions.
:::

### Q2. Why does multi-column PDF extraction break when using naive left-to-right text dumpers?
::: details Show Answer
Line-by-line dumpers concatenate Line 1 of Column A directly with Line 1 of Column B into one nonsensical sentence. **Layout-aware models** detect reading-order regions (`paragraphs`, `tables`, `headers`) first, reading all of Column A cleanly before Column B.
:::

---

**Next:** [5.4 Audio & Voice AI →](/roadmap/phase-05-multimodal-and-knowledge-graphs/04-audio)
