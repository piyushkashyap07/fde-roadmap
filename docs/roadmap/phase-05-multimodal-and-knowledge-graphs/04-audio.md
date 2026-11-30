# 5.4 Audio & Voice AI

## Why an FDE Needs This

Customer-support call centers, sales enablement teams, telehealth clinics, and field technicians generate massive volumes of **unstructured audio**. Forward Deployed Engineers build pipelines that transcribe multi-speaker calls accurately (with **speaker diarization** and domain vocabulary), redact sensitive PII, summarize action items into CRMs, or power low-latency **real-time voice agents**.

---

## Core Topics Checklist

- **Speech-to-Text (STT):** **Whisper** (`whisper-1` / Azure OpenAI Whisper / `faster-whisper`) & **Azure AI Speech**, timestamps (`verbose_json`), `prompt` hints for domain jargon
- **Speaker Diarization & PII Redaction:** Splitting `"Speaker 1"` vs. `"Speaker 2"` (Agent vs. Customer) + stripping card numbers/SSNs before indexing
- **Text-to-Speech (TTS):** Neural voices (`tts-1`, Azure AI Speech), streaming PCM/MP3 chunks for low time-to-first-audio
- **Real-Time Voice Architecture:** Cascaded (`Audio -> STT -> LLM -> TTS`) vs. Native Speech-to-Speech (`Realtime API` over WebSockets / WebRTC)

---

## 1. Call Transcription + Structured CRM Extraction (`Python`)

Two production details save huge headaches with Whisper:
1. Pass domain-specific jargon, product names, and acronyms in **`prompt=`** so Whisper doesn't mishear internal terms!
2. Chunk/compress huge `.wav` files (`> 25 MB` API limit) using `ffmpeg` (`16kHz` mono MP3/OGG shrinks a 100 MB WAV to `< 8 MB` cleanly).

```python
from pydantic import BaseModel


class CallSummary(BaseModel):
    customer_intent: str
    sentiment: str
    action_items: list[str]
    escalate_to_human: bool


async def transcribe_and_summarize(client, audio_path: str) -> CallSummary:
    with open(audio_path, "rb") as audio_file:
        transcript = await client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            response_format="verbose_json",
            prompt="Customer support call for Acme Cloud. Terms: Kubernetes, Entra ID, SOC2.",
        )

    resp = await client.beta.chat.completions.parse(
        model="gpt-4o-mini",
        temperature=0.0,
        messages=[
            {"role": "system", "content": "Extract structured CRM call notes from this transcript."},
            {"role": "user", "content": transcript.text},
        ],
        response_format=CallSummary,
    )
    return resp.choices[0].message.parsed
```

---

## 2. Real-Time Voice Agents: Cascaded vs. Native Speech-to-Speech

```mermaid
flowchart LR
    subgraph Cascaded["Cascaded Pipeline (~900–1,500ms latency)"]
        Mic1["User Audio"] --> STT["Streaming STT"] --> LLM1["Streaming LLM"] --> TTS["Streaming TTS"] --> Spk1["Audio Out"]
    end

    subgraph Realtime["Native Realtime S2S (~300–500ms latency)"]
        Mic2["User Audio (WebRTC / WSS)"] <-->|"Multimodal Token Stream + Interruptions"| RT["Native Audio Model\n(GPT-4o Realtime / Gemini Live)"]
    end
```

- **Use Cascaded (`STT -> LLM -> TTS`)** when you need deterministic audit logs of exact intermediate text, strict pre-LLM PII redaction, or cheap batch processing.
- **Use Native Speech-to-Speech (WebRTC / WebSocket)** when natural turn-taking, **barge-in interruption handling**, and sub-500ms conversational feel are essential.

---

## Practice Questions

### Q1. A support team complains Whisper transcribes their internal product `"KubeSync"` as `"Cube Sink"` and `"PII"` as `"pie"` across 1,000 call recordings. What 1-line parameter fixes most of these errors?
::: details Show Answer
Pass a domain glossary in the **`prompt=`** parameter (e.g., `prompt="Acme Engineering Support: KubeSync, PII, Entra ID, pgvector"`)—and for large enterprise call centers, combine with **Azure AI Speech custom phrase lists** or post-transcription LLM correction.
:::

### Q2. In a cascaded live voice assistant (`STT -> LLM -> TTS`), why must TTS start synthesizing sentence-by-sentence while the LLM is still streaming?
::: details Show Answer
Waiting for the full LLM paragraph (`~2.5s`) before starting TTS (`~0.8s`) pushes total response silence past `3.5s`, causing users to interrupt (*"Hello? Are you there?"*). Streaming LLM tokens into a **sentence boundary buffer** feeds TTS phrase #1 immediately, cutting perceived latency below `~1s`.
:::

---

**Next:** [5.5 Video Basics →](/roadmap/phase-05-multimodal-and-knowledge-graphs/05-video-basics)
