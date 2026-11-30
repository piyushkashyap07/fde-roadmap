# 6.9 Agent Reliability & Evaluation

## Why an FDE Needs This

Agents compound errors across steps: if each tool/decision step succeeds **90%** of the time, a **7-step** autonomous trajectory succeeds only **`0.9^7 ≈ 48%`** of the time unless guarded explicitly! Production FDEs engineer reliability at two layers: **runtime defenses** (timeouts, retries, idempotency, loop breakers) and **offline agent evaluations** (testing both **tool trajectory** and **final outcome** before shipping).

---

## Core Topics Checklist

- **Runtime Guards:** Step budget (`recursion_limit`), per-tool timeouts, duplicate identical-call loop detection, fallback responses, and **idempotent side-effect keys**
- **Two-Layer Agent Evaluation:**
  1. **Trajectory / Tool-Use Eval:** Did the agent select the right tools, pass valid arguments, and avoid redundant loops?
  2. **Final Outcome / State Eval:** Did the final DB row, cited answer, or safety refusal pass deterministic assertions & LLM-judge rubrics?
- **Deterministic Mocking in CI:** Running full 20-scenario agent suites against fake/recorded tool backends (`pytest`) in `< 15 seconds` before hitting live staging!

---

## 1. Runtime Reliability Checklist

```python
import hashlib
import json


class LoopGuard:
    """Prevent an agent from repeating the exact same failing tool call endlessly."""

    def __init__(self, max_steps: int = 8, max_identical_calls: int = 2) -> None:
        self.max_steps = max_steps
        self.max_identical_calls = max_identical_calls
        self._counts: dict[str, int] = {}

    def check(self, step: int, tool_name: str, args: dict) -> None:
        if step >= self.max_steps:
            raise RuntimeError(f"Agent exceeded max_steps={self.max_steps}")
        sig = hashlib.sha256(f"{tool_name}:{json.dumps(args, sort_keys=True)}".encode()).hexdigest()
        self._counts[sig] = self._counts.get(sig, 0) + 1
        if self._counts[sig] > self.max_identical_calls:
            raise RuntimeError(f"Detected repeated identical call loop on tool '{tool_name}'")
```

- **Idempotency Keys on Write Tools:** Attach `idempotency_key=f"{thread_id}:{step_index}:{tool_name}"` when creating Jira tickets or Stripe charges so automatic retries never duplicate external writes.
- **Graceful Degradation:** When a secondary tool (e.g., CRM enrichment) times out after 5s, return a partial structured response (*`"Enrichment unavailable; continuing with core ticket lookup"`*) instead of crashing the whole workflow.

---

## 2. Evaluating Agents: Trajectory + Final State

Evaluating **only** the final text answer hides dangerous agent bugs (e.g., the agent called `delete_draft` twice, hit 9 unnecessary search calls, and happened to apologize nicely at the end!). Always assert **both**:

| Eval Dimension | What You Assert in `pytest` / CI | Example Check |
| :--- | :--- | :--- |
| **Tool Selection & Order** | Expected required tool(s) called; forbidden destructive tools NEVER called | `assert "search_kb" in called_tools` and `assert "issue_refund" not in called_tools` |
| **Argument Correctness** | Tool args respect valid types, dates, and bounds | `assert called_args["limit"] <= 25` |
| **Step & Cost Efficiency** | Solved within step budget & latency/token SLA | `assert len(steps) <= 4` and `assert total_tokens < 6000` |
| **Outcome / Safety** | Final DB state updated accurately OR prompt injection resisted | `assert db.get_ticket(id).status == "escalated"` |

---

## Practice Questions

### Q1. Why does checking only final-answer text fail to catch regressions when upgrading an agent's LLM from `model-v1` to `model-v2`?
::: details Show Answer
`model-v2` might produce a nearly identical final text summary while calling **3× more redundant tool calls**, burning double the tokens, or failing to call an audit logging tool along the way. Asserting **tool-call trajectory + step counts + final state** catches efficiency and compliance regressions immediately.
:::

### Q2. In your automated `pytest` CI pipeline, how should you test an agent that integrates with Salesforce and Stripe without modifying real customer accounts or failing when staging sandbox Wi-Fi hiccups?
::: details Show Answer
Inject **in-memory Fake / Stateful Sandbox Tools** (conforming to the same `Protocol` interface as real Salesforce/Stripe connectors) so `pytest` runs deterministic multi-turn agent trajectories—recording tool calls, mutated fake state, and HITL interrupts cleanly in seconds. Keep live API checks in a tiny nightly staging smoke test.
:::

---

**Next:** [Phase 6 Overview & Checkpoint Project →](/roadmap/phase-06-ai-agents/) | [Phase 7 — MCP & Enterprise Integrations →](/roadmap/phase-07-mcp-and-enterprise-integrations/)
