# 8.7 Guardrails & Content Safety

## Why an FDE Needs This

Enterprise AI deployments operate under strict brand, legal, and safety policies: never insult customers, never offer unauthorized medical/legal advice, block prompt-injection attempts cleanly, redact PII on the way out, and reject toxic or off-topic inputs cheaply **before wasting frontier LLM tokens**.

---

## Core Topics Checklist

- **Input vs. Output Guardrails:** Fast pre-LLM checks (PII, max length, jailbreak/Prompt Shield, off-topic router) vs. post-LLM checks (citation presence, schema validation, groundedness, PII leak scan)
- **Deterministic vs. Classifier/Cloud Guardrails:** Regex/allowlists (`< 2ms`, `$0`) -> **Azure AI Content Safety** (Prompt Shields + Groundedness Detection) / **AWS Bedrock Guardrails** / **NVIDIA NeMo Guardrails**
- **Latency Architecture:** Running lightweight guardrails **in parallel** (`asyncio.gather`) rather than chaining 3 serial LLM moderators before streaming starts
- **Fail-Closed vs. Fail-Open Policy:** Knowing which checks block requests if the guardrail API times out vs. degrade gracefully

---

## 1. Layered Guardrail Pipeline

```mermaid
flowchart LR
    In["User Input"] --> Det["1. Fast Deterministic Gate (< 2ms)\nMax length · Regex PII · Blocklist"]
    Det --> InGuard["2. Parallel Pre-Check\nAzure Prompt Shield / Topic Classifier"]
    InGuard --> LLM["3. Main RAG / LLM Generation"]
    LLM --> OutGuard["4. Post-Check\nPydantic Schema · Citation Verify · Out-PII Scan"]
    OutGuard --> User["Verified Response"]
```

| Guardrail Layer | Tooling Examples | Target Threat | Latency Budget |
| :--- | :--- | :--- | :--- |
| **Input Deterministic** | Python `len()`, regex, blocklist | Token bombs (DoS), obvious credentials | `< 2ms` |
| **Input AI Safety** | **Azure AI Content Safety Prompt Shields** / Llama Guard | Jailbreaks, direct/indirect prompt injection, hate/self-harm | `40–120ms` |
| **Output Deterministic** | Pydantic `.parse()`, URL domain allowlist, PII scan | Broken JSON, SSRF Markdown images, leaked emails/SSNs | `< 5ms` |
| **Output Groundedness** | Citation check + **Azure Groundedness API** / NLI | Unsupported claims on high-stakes workflows | Async or sync (`< 250ms` on high-risk) |

---

## 2. Guardrail Pitfall: Don't Ruin Streaming Latency!

Wait—if you buffer an entire 500-token LLM response to run an external Output Safety LLM check before sending byte #1, **you completely break SSE streaming (TTFT jumps from 0.4s to 6s)**!
- For interactive chat, run **fast input shields upfront** + **streaming chunk regex/safety checks in-flight** (plus async post-turn auditing/flagging on telemetry), reserving full synchronous output moderation strictly for high-liability flows (e.g., customer-facing medical/financial outputs).

---

## Practice Questions

### Q1. A compliance officer asks your team to block off-topic requests (e.g., employees asking your internal HR Slack bot to write personal Python homework or stock advice). What is the cheapest, fastest way to enforce this?
::: details Show Answer
Use a lightweight **pre-LLM intent router / guardrail classifier** (`gpt-4o-mini` / small local classifier or Azure Content Safety / NeMo Guardrails topic check) returning a constrained enum (`hr_policy` vs. `off_topic`), rejecting `off_topic` cleanly with a standard guidance message in `~150ms` without running RAG search or frontier GPT-4o synthesis.
:::

### Q2. Should a banking customer-support guardrail **fail open** or **fail closed** if the PII/Content-Safety guardrail microservice returns a `503` timeout?
::: details Show Answer
For regulated enterprise/banking workflows, sensitive output & PII guardrails should **fail closed** (return a safe retry/escalation message rather than risking unvetted PII exposure or unsafe policy violations).
:::

---

**Next:** [8.8 Enterprise AI Governance →](/roadmap/phase-08-security-identity-governance/08-enterprise-governance)
