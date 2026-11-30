# 9.8 Model Gateways & Self-Hosting (`LiteLLM`, `vLLM`, `Ollama`)

## Why an FDE Needs This

Enterprise AI architectures rarely stay locked to a single regional LLM deployment forever—when `Azure OpenAI eastus` hits a 429 spike, a healthcare client demands **zero-egress on-prem open weights (`Llama 3` / `Qwen`)**, or Finance asks to enforce per-team token budgets across GPT-4o, Claude, and Gemini, you solve it cleanly with an **AI Gateway (`LiteLLM`)** and high-throughput **self-hosted serving (`vLLM` / `Ollama`)**.

---

## Core Topics Checklist

- **AI Model Gateway (`LiteLLM` / Azure APIM):** Single unified OpenAI-compatible API endpoint handling **multi-region failover (`429`/`503`)**, **virtual keys + per-team USD/TPM budgets**, and centralized logging
- **Managed API vs. Self-Hosted GPUs:** Total Cost of Ownership (TCO), latency, burst scaling, and air-gapped compliance trade-offs
- **High-Throughput GPU Serving (`vLLM`):** Why HuggingFace `.generate()` crawls under concurrent users vs. **PagedAttention** + **Continuous Batching**
- **Local Development (`Ollama`):** Running local quantized weights offline on dev laptops cleanly behind the same OpenAI-compatible interface

---

## 1. Model Gateway Architecture (`LiteLLM` Proxy)

```mermaid
flowchart LR
    Apps["FastAPI Apps & Agents"] --> GW["LiteLLM Gateway\n- Per-Tenant Virtual Keys & Budgets\n- Prompt/Cost Telemetry\n- Rate Limit & Retries"]
    GW -- "Primary" --> AZ1["Azure OpenAI (eastus)"]
    GW -- "Failover on 429/503" --> AZ2["Azure OpenAI (swedencentral)"]
    GW -- "Low-Cost / Air-Gapped" --> VLLM["Self-Hosted vLLM Cluster (Qwen / Llama)"]
```

Because **LiteLLM**, **vLLM**, and **Ollama** all expose the exact same OpenAI `/v1/chat/completions` contract, your Python backend only switches `base_url` + `model` name without rewriting SDK code!

---

## 2. Managed APIs vs. `vLLM` Self-Hosting (How FDEs Decide)

| Factor | Managed Endpoints (`Azure OpenAI` / `Bedrock`) | Self-Hosted GPUs (`vLLM` on A100/H100) |
| :--- | :--- | :--- |
| **Time to Ship & Ops Burden** | Minutes; zero GPU patching | High (GPU drivers, autoscaling cold starts of 2–5 min, CUDA OOM tuning) |
| **Cost at Low/Bursty Traffic** | **Vast winner** (pay-per-token; `$0` idle!) | Expensive (idle GPUs burn thousands/month 24/7!) |
| **When Self-Hosting Wins** | — | **Strict air-gapped networks**, sustained high 24/7 token volume, or **custom fine-tuned LoRA weights** |

### Why `vLLM` Beats Naive HuggingFace Inference

- **Continuous Batching:** Instead of waiting for the longest sequence in a fixed batch to finish before starting new requests, `vLLM` injects new requests at every token generation step—boosting throughput **5–20×**.
- **PagedAttention:** Eliminates KV-cache memory fragmentation by paging attention keys/values like OS virtual memory!

---

## Practice Questions

### Q1. A startup handling only 20,000 chat messages per week (~4M tokens/month) asks to deploy 2× A100 GPU VMs running Llama-3-70B on `vLLM` "to save money on OpenAI API bills." Show why the math doesn't work yet.
::: details Show Answer
2× A100 cloud VMs cost **thousands of dollars per month 24/7** even while sitting 98% idle overnight and on weekends—whereas 4M tokens/month on a managed mini/frontier API costs roughly **`$5–$30/month`** with zero GPU ops! Self-hosting `vLLM` only pays off financially at **high sustained utilization** (hundreds of millions/billions of tokens monthly) or strict air-gapped security mandates.
:::

### Q2. Why run **`Ollama`** on developer laptops while targeting **Azure OpenAI / `vLLM`** in production?
::: details Show Answer
`Ollama` lets engineers test agent loops, Pydantic structured parsing, and offline unit workflows locally for `$0` using an OpenAI-compatible `http://localhost:11434/v1` API—then deploy the exact same FastAPI code against production Azure OpenAI or `vLLM` simply by changing `LLM_BASE_URL` and `MODEL_NAME` env vars.
:::

---

**Next:** [Phase 9 Overview & Checkpoint Project →](/roadmap/phase-09-cloud-devops-llmops/) | [Phase 10 — FDE Consulting & Delivery →](/roadmap/phase-10-fde-consulting-and-delivery/)
