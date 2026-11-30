# 5.2 Image Understanding

## Why an FDE Needs This

From extracting bar-chart numbers inside quarterly slide decks to classifying field-inspection defect photos or reading architecture diagrams attached to Jira tickets, **Vision-Language Models (VLMs)** solve visual tasks in 10 lines of Python without training custom object-detection CNNs from scratch.

---

## Core Topics Checklist

- **Passing Images to VLMs:** Base64 data URLs (`image_url`) vs. signed HTTPS Blob URLs, resizing/compression before upload
- **Core Capabilities:** Visual QA (VQA), dense captioning for search indexing, defect/damage inspection, and **Structured JSON Extraction from images**
- **Visual Document Retrieval:** Indexing slide/diagram descriptions alongside page thumbnails
- **Guardrails:** Preventing hallucinated chart numbers (require explicit value verification / bounding prompts)

---

## 1. Calling a Vision-Language Model with Structured Output (`Python`)

Never dump huge multi-megabyte BMP/PNGs straight into `base64`. Resize cleanly with `Pillow` first, then enforce a **Pydantic schema** with `.parse()`:

```python
import base64
from io import BytesIO
from PIL import Image
from pydantic import BaseModel, Field


class ChartSummary(BaseModel):
    chart_title: str
    chart_type: str = Field(..., description="bar, line, pie, or architecture_diagram")
    key_takeaways: list[str]
    extracted_metrics: dict[str, str]


def encode_resized_image(path: str, max_side: int = 1280) -> str:
    with Image.open(path) as img:
        img = img.convert("RGB")
        img.thumbnail((max_side, max_side))
        buf = BytesIO()
        img.save(buf, format="JPEG", quality=85)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        return f"data:image/jpeg;base64,{b64}"


async def analyze_chart(client, image_path: str) -> ChartSummary:
    data_url = encode_resized_image(image_path)
    resp = await client.beta.chat.completions.parse(
        model="gpt-4o",
        temperature=0.0,
        messages=[
            {
                "role": "system",
                "content": "Extract only values clearly visible in the image. Do not guess obscured labels.",
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Summarize this chart for RAG indexing."},
                    {"type": "image_url", "image_url": {"url": data_url, "detail": "high"}},
                ],
            },
        ],
        response_format=ChartSummary,
    )
    return resp.choices[0].message.parsed
```

---

## 2. Visual Document Retrieval Pattern

How to make 500-slide executive decks searchable:
1. Render each slide/page to PNG (`fitz.Page.get_pixmap(dpi=150)`).
2. Run a batched VLM captioning pass producing structured takeaways + chart metrics -> embed into `pgvector` / Qdrant with `page_image_blob_url` metadata.
3. At query time, retrieve top-3 slides -> pass **both** the text summary and the `page_image_blob_url` to the VLM to answer subtle spatial questions (*"Which arrow connects Billing to Auth?"*).

---

## Practice Questions

### Q1. A warehouse QA app sends 12-megapixel raw phone photos directly to `gpt-4o` without resizing, hitting `413 Payload Too Large` and slow 6-second uploads. How do you fix it?
::: details Show Answer
Resize images client/server-side via `Pillow` (`img.thumbnail((1280, 1280))` + JPEG quality `85`) before base64-encoding (or upload compressed JPEGs to Azure Blob Storage and pass short-lived SAS URLs). This slashes payload size from ~8 MB down to ~150 KB with zero loss in visual legibility.
:::

### Q2. Why might a VLM invent intermediate data points on an unlabeled line chart, and how do you defend against it?
::: details Show Answer
Without numeric data labels printed on bars/points, VLMs visually approximate pixel heights as educated guesses. Prompt explicitly (*"Report numeric values only if labeled; otherwise describe directional trend only"*) and validate against underlying CSV/Excel sources whenever exact financial figures are required.
:::

---

**Next:** [5.3 Document Intelligence →](/roadmap/phase-05-multimodal-and-knowledge-graphs/03-document-intelligence)
