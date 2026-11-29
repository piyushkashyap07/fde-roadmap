# 3.5 Structured Outputs

## Why an FDE Needs This

Downstream enterprise code—PostgreSQL tables, FastAPI endpoints, CRM workflows, Jira ticket creators—cannot reliably parse free-form markdown paragraphs like *"Sure! Here's the JSON you asked for..."*. **Structured Outputs** constrain the LLM to produce valid JSON matching a **Pydantic v2 schema** (via constrained decoding) and validate every returned field before your application touches it.

---

## Core Topics Checklist

- **Why Regex / String Parsing Fails:** Markdown fences, trailing commas, invented keys, wrong data types
- **Two Modes Compared:** JSON mode (`response_format={"type": "json_object"}`) vs. **Schema-Enforced Structured Outputs** (`client.beta.chat.completions.parse` / Strict JSON Schema)
- **Pydantic Validation & Custom Rules:** `Literal`, `Field`, nested models, `@field_validator` / `@model_validator` for semantic invariants
- **Handling Edge Cases:** Model `refusal`, `length` truncation (`finish_reason == "length"`), retry-with-error-feedback loop

---

## 1. JSON Mode vs. Schema-Enforced Structured Outputs

| Approach | Guarantees Valid JSON Syntax? | Enforces Exact Schema & Types? | Reliability |
| :--- | :---: | :---: | :--- |
| Prompting `"Output only JSON"` | No | No | Fragile—wraps in ```` ```json ```` fences or drops keys |
| `response_format={"type": "json_object"}` | Yes | **No** | Valid JSON, but model can still invent/omit fields |
| **Strict Schema / `parse(..., response_format=MyModel)`** | **Yes** | **Yes** *(Constrained Decoding)* | **Production standard**—grammar constrains token sampling directly |

---

## 2. Production Pydantic Extraction Pattern (`Azure OpenAI` / `OpenAI`)

```python
from typing import Literal, Optional
from pydantic import BaseModel, Field, model_validator


class ExtractedInvoice(BaseModel):
    vendor_name: str = Field(..., description="Legal vendor name on the invoice")
    currency: Literal["USD", "INR", "EUR", "GBP"]
    subtotal: float = Field(..., ge=0)
    tax_amount: float = Field(..., ge=0)
    total_amount: float = Field(..., ge=0)
    po_number: Optional[str] = Field(None, description="Purchase Order ID if present")

    @model_validator(mode="after")
    def verify_math_consistency(self) -> "ExtractedInvoice":
        if abs((self.subtotal + self.tax_amount) - self.total_amount) > 0.05:
            raise ValueError("subtotal + tax_amount does not match total_amount")
        return self
```

Calling `.parse()` enforces the JSON structure on the wire, then runs your custom Pydantic cross-field validator (`verify_math_consistency`) immediately in Python:

```python
async def extract_invoice(client, raw_ocr_text: str) -> ExtractedInvoice:
    completion = await client.beta.chat.completions.parse(
        model="gpt-4o-mini",
        temperature=0.0,
        max_tokens=500,
        messages=[
            {"role": "system", "content": "Extract invoice fields accurately. Use null if absent."},
            {"role": "user", "content": raw_ocr_text},
        ],
        response_format=ExtractedInvoice,
    )

    msg = completion.choices[0].message
    if msg.refusal:
        raise ValueError(f"Model refused extraction: {msg.refusal}")
    if msg.parsed is None:
        raise RuntimeError(f"Extraction incomplete (finish_reason={completion.choices[0].finish_reason})")
    return msg.parsed
```

---

## 3. Recovering When Semantic Validation Fails

Constrained JSON decoding guarantees syntax and JSON Schema types—**not business arithmetic** (`subtotal + tax != total`) or valid foreign keys (`account_id` exists in Postgres).

When `ValidationError` fires on a semantic rule:
1. Check `finish_reason == "length"` first (if truncated, raise `max_tokens` instead of blindly retrying).
2. Otherwise pass the exact **`str(validation_error)`** back to the model once in a repair message (`"Your JSON failed validation: <error>. Fix and re-output."`).
3. If the 2nd attempt still fails, route the document to **human review** instead of guessing silently.

::: tip Use `Optional[...]` Instead of Making Fields Mandatory When Data Might Be Missing
If `po_number: str` is required on the schema when half your invoices lack PO numbers, **strict schema decoding will force the model to hallucinate a fake PO number** just to satisfy the type! Always mark genuinely optional fields `Optional[str] = None`.
:::

---

## Practice Questions

### Q1. Why can setting every field as non-nullable (`str` instead of `Optional[str]`) in a Strict Structured Output schema *increase* hallucinations?
::: details Show Answer
Strict JSON schema decoding forbids the model from outputting `null` or omitting a required key. When a document lacks that field (e.g., missing `po_number`), the model is mathematically forced to pick string tokens—producing fabricated values like `"PO-00000"` or guessing an unrelated number on the page.
:::

### Q2. Your `.parse()` call raises a JSON parse error in production even with `response_format=ExtractedInvoice`, and logs show `finish_reason="length"`. What happened?
::: details Show Answer
The JSON response was cut off mid-object because `max_tokens` was too small for a dense document (e.g., an invoice with 80 line items). Even strict structured outputs cannot close braces if generation halts at `max_tokens`. Fix by raising `max_tokens` or chunking large lists.
:::

---

**Next:** [3.6 Context Engineering →](/roadmap/phase-03-ml-and-llm-engineering/06-context-engineering)
