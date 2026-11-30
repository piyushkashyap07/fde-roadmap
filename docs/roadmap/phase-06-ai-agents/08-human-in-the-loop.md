# 6.8 Human-in-the-Loop (HITL)

## Why an FDE Needs This

No enterprise CISO or VP of Operations will let an LLM **refund \$5,000, delete database records, modify firewall rules, or email 2,000 customers unreviewed** on Day 1. **Human-in-the-Loop (HITL)** is how FDEs ship high-value automation safely—letting the agent do 95% of the research and drafting automatically, then **pausing cleanly for 1-click human sign-off before executing risky writes**.

---

## Core Topics Checklist

- **Risk Tiering Matrix:** Read-only (`Auto`) -> Reversible Draft (`Auto + Notify`) -> External/Destructive Side-Effect (`Mandatory HITL Gate`)
- **Pause & Resume Architecture:** Saving pending action proposal to PostgreSQL (`LangGraph interrupt()`), notifying reviewer (Web UI / Slack interactive button), verifying reviewer authority, and resuming cleanly
- **Edit Before Approve:** Letting the reviewer tweak proposed fields (e.g., edit email body or lower refund amount) before resuming
- **Compliance Audit Trail:** Immutable log (`thread_id`, `proposed_payload`, `edited_payload`, `reviewer_id`, `decision`, `timestamp`)

---

## 1. End-to-End Approval Flow (FastAPI + LangGraph + Slack/UI)

```mermaid
sequenceDiagram
    participant Agent as LangGraph Agent
    participant DB as PostgreSQL (Checkpoints + Approvals)
    participant Reviewer as Human Manager (Web / Slack)

    Agent->>DB: Hit interrupt() before high-risk write\nSave state + pending_action
    Agent-->>Reviewer: Push Slack/UI Approval Card ("Issue $400 credit?")
    Note over Agent,Reviewer: Agent worker consumes 0 CPU/RAM while waiting!
    Reviewer->>DB: POST /approvals/{id} (RBAC check + approve/edit)
    DB->>Agent: Command(resume={"approve": true, "edits": ...})
    Agent->>DB: Execute side effect with Idempotency-Key + write Audit Log
```

---

## 2. Action Risk Classification Matrix

| Risk Tier | Example Actions | Policy |
| :--- | :--- | :--- |
| **Tier 0 — Read-Only** | Query Postgres analytics, search Confluence RAG, inspect logs | Execute autonomously (`tenant_id` ACL enforced) |
| **Tier 1 — Internal Draft** | Create draft Jira comment, draft email in Outlook Drafts, flag Slack alert | Auto-execute with clear `"AI Draft"` label & audit trace |
| **Tier 2 — External / Mutating** | Send customer email, issue refund, update CRM deal stage, revoke access | **Mandatory HITL `interrupt()` + Reviewer RBAC verification** |
| **Tier 3 — Irreversible / Bulk** | `DROP TABLE`, bulk delete `> 10` accounts, change IAM roles | **Block agent execution entirely** (propose runbook command for manual admin execution only) |

::: warning Always Verify Reviewer RBAC on Resume!
Never expose `/approvals/{thread_id}/resume` without checking that the human clicking "Approve" actually has organizational permission (`manager` / `finance_approver` role) to approve that action and belongs to the same `tenant_id`!
:::

---

## Practice Questions

### Q1. An AI sales agent pauses at `interrupt()` waiting for an Account Executive to approve sending a contract email—but instead of waiting passively, a developer implements polling with `while not approved: time.sleep(2)` inside a FastAPI request handler. What breaks?
::: details Show Answer
Holding an open HTTP request + Python worker blocked in `time.sleep(2)` ties up server threads, fails if the human takes 3 hours to click "Approve" (HTTP gateway timeout after 60s), and breaks if the container restarts! With **database checkpointing (`PostgresSaver`)**, the worker exits cleanly in milliseconds while waiting (`0` RAM/CPU), and a separate webhook/endpoint resumes the graph whenever the human responds.
:::

### Q2. Why let a human reviewer **edit** a proposed tool payload on the approval screen instead of only offering binary **Approve / Reject**?
::: details Show Answer
If the agent drafted a customer email that is 90% accurate except for one wrong date, binary Reject forces either throwing away all work or running slow multi-turn regeneration. Letting reviewers tweak 1 field and click **Approve & Send** maximizes human adoption and captures clean edited pairs for future evals!
:::

---

**Next:** [6.9 Agent Reliability & Evaluation →](/roadmap/phase-06-ai-agents/09-agent-reliability)
