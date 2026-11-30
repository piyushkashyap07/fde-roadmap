# 8.4 AI Data Security & PII

## Why an FDE Needs This

Legal and privacy teams ask two immediate questions before approving any enterprise AI launch: **"Are we sending customer PII (`SSN`, credit cards, patient names, emails) into third-party LLM logs or vector embeddings?"** and **"Can we delete a user's data across Postgres, caches, and traces cleanly on a GDPR/deletion request?"**

---

## Core Topics Checklist

- **Data Classification Tiers:** Public -> Internal -> Confidential -> Restricted PII/PHI/PCI
- **PII Detection & Masking:** Regex + NER pipelines (**Microsoft Presidio**, Azure AI Language PII) replacing sensitive tokens (`<PERSON_1>`, `<EMAIL_1>`) *before* sending prompts to LLMs (and optionally re-hydrating locally if needed!)
- **Zero Data Retention (ZDR) & Training Opt-Out:** Using enterprise agreements (`Azure OpenAI` / ZDR endpoints) where prompts/completions are not stored or trained on
- **Log Scrubbing & Deletion:** Redacting PII from Langfuse/OpenTelemetry traces, Redis caches, and supporting cascaded deletes (`ON DELETE CASCADE`)

---

## 1. Detect-Mask-Rehydrate Pattern (`Presidio` / Regex + Lookup Map)

When integrating third-party cloud LLMs with strict privacy mandates, mask PII at your FastAPI boundary *before* the LLM call:

```python
import re

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_RE = re.compile(r"\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b")


def redact_pii(text: str) -> tuple[str, dict[str, str]]:
    """Replace sensitive emails/phones with reversible placeholders locally."""
    mapping: dict[str, str] = {}
    counter = 0

    def _sub(pattern: re.Pattern, label: str, s: str) -> str:
        def repl(match: re.Match) -> str:
            nonlocal counter
            counter += 1
            token = f"<{label}_{counter}>"
            mapping[token] = match.group(0)
            return token

        return pattern.sub(repl, s)

    masked = _sub(EMAIL_RE, "EMAIL", text)
    masked = _sub(PHONE_RE, "PHONE", masked)
    return masked, mapping
```

*(Note: For names, addresses, medical records, and national IDs across languages, pair deterministic regexes with **Microsoft Presidio Analyzer/Anonymizer** NER models locally in-VNet!)*

---

## 2. Production Data Hygiene Rules

1. **Scrub Observability Traces Too:** Sending masked text to GPT-4o doesn't help if your FastAPI middleware logs unmasked `payload.json()` straight into Datadog or Langfuse! Run PII redaction **before writing logs/traces**.
2. **Never Embed Secrets or Credentials:** Strip `API_KEY`, bearer tokens, and raw credit-card strings *before* generating RAG embeddings—once embedded or cached in logs, tracking where secrets spread becomes painful.
3. **Retention & Right to Erasure:** Enforce `ttl` on Redis session caches (`SETEX`), configure log retention windows (`30–90` days), and rely on `document_id ON DELETE CASCADE` so deleting a source record removes every chunk and summary atomically.

---

## Practice Questions

### Q1. Why do regexes alone fail as a complete enterprise PII detector for GDPR/HIPAA documents, and what complements them?
::: details Show Answer
Regexes handle structured identifiers well (emails, SSNs, credit cards), **but cannot reliably spot unstructured names (`"John Doe"`), home addresses, or diagnoses** without huge false-positive rates (`"May"` month vs. person). Pair regex recognizers with an **NLP/NER entity recognizer** (such as **Microsoft Presidio** running locally inside your VNet).
:::

### Q2. A RAG system embeds full unredacted customer support tickets containing credit-card digits, and security asks to prove no PII remains in backups/traces. What architectural safeguard prevents PII from entering RAG + traces in the first place?
::: details Show Answer
Run a **PII redaction / scrubbing stage at the very start of the ingestion pipeline** (and in telemetry trace exporters) *before* text is chunked, embedded, indexed into `pgvector`, or sent to LLM observability platforms.
:::

---

**Next:** [8.5 RAG Security & Tenant Isolation →](/roadmap/phase-08-security-identity-governance/05-rag-security)
