# 8.6 Agent Security & Sandboxing

## Why an FDE Needs This

When an AI agent can execute Python code, call Jira/Salesforce write endpoints, or browse internal URLs, **every tool becomes an attack surface**. Securing agents means treating LLM tool calls as **untrusted user actions**—enforcing server-side AuthZ, sandboxing code execution away from production networks, blocking SSRF, and keeping immutable audit logs.

---

## Core Topics Checklist

- **Least-Privilege Tool Execution:** Separate **Read-Only** vs. **HITL-Gated Write** tokens; use On-Behalf-Of (`OBO`) user credentials rather than god-mode admin keys
- **Code Execution Sandboxing:** Never call Python `exec(code)` or `subprocess` on your FastAPI host! Isolate untrusted LLM-generated Python inside **E2B / Firecracker microVMs / locked-down gVisor containers** (zero access to env secrets, cloud metadata `169.254.169.254`, or internal VPC)
- **SSRF Defense on URL/Fetch Tools:** Blocking private RFC-1918 IPs (`10.0.0.0/8`, `127.0.0.1`, `169.254.169.254`) so prompt injection cannot trick an agent into probing Azure/AWS instance metadata or internal services!
- **Immutable Audit Trails:** Logging `(actor_user_id, thread_id, tool_name, args_redacted, approved_by, result_status, timestamp)`

---

## 1. Never `exec()` LLM Code on Your API Server

If an agent generates Python code (`pandas` chart analysis) and you run `exec(code)` directly inside your FastAPI container, a single prompt injection can run `os.environ["AZURE_OPENAI_API_KEY"]` or `os.environ["DATABASE_URL"]` and read every tenant's secret immediately!

```mermaid
flowchart LR
    Agent["LangGraph Agent\n(Holds API/DB Secrets)"] -- "Untrusted Python Script" --> Sandbox["Ephemeral Sandbox Container / MicroVM\n- Non-root user\n- Read-only rootfs\n- Egress Network DISABLED\n- Zero Env Secrets\n- 15s CPU/RAM Cap"]
    Sandbox -- "Stdout / Chart PNG Only" --> Agent
```

---

## 2. SSRF Guard for URL-Fetching / Web Tools

If an agent has a `fetch_webpage(url)` tool, validate resolved DNS IPs **before connecting** to block Cloud Metadata (`169.254.169.254`) and private VPC probes:

```python
import ipaddress
import socket
from urllib.parse import urlparse


def assert_safe_public_url(url: str) -> None:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("Invalid URL scheme or hostname")

    for info in socket.getaddrinfo(parsed.hostname, None):
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
            raise ValueError(f"Blocked SSRF target IP: {ip}")
```

---

## Practice Questions

### Q1. An enterprise analytics agent generates Python scripts to analyze uploaded CSVs, running inside the main FastAPI Kubernetes Pod via Python `subprocess.run(["python", "-c", code])`. What two critical secrets/infrastructure risks does this expose?
::: details Show Answer
1. **Environment & Credential Theft:** Subprocesses inherit all FastAPI Pod environment variables (`DATABASE_URL`, API keys) and mounted secrets.
2. **Cloud Metadata & Internal Network Pivot:** Code inside the cluster pod can query `http://169.254.169.254/...` (Azure IMDS / AWS metadata) to steal the Pod's Managed Identity OAuth token or attack internal Postgres/Redis services. Always isolate code execution inside a separate **network-isolated microVM/sandbox** with zero injected credentials.
:::

### Q2. Why should agent audit logs record **both** `"who prompted the agent"` (`requester_user_id`) **and** `"who approved the write"` (`approver_user_id`)?
::: details Show Answer
For SOC2/ISO compliance and incident forensics, enterprises must distinguish autonomous drafts initiated by Employee A from finalized mutations (`send_wire`, `update_crm`) authorized by Approver B—including exact input arguments and timestamp proof.
:::

---

**Next:** [8.7 Guardrails & Content Safety →](/roadmap/phase-08-security-identity-governance/07-guardrails)
