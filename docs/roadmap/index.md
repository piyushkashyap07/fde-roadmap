---
title: Complete 11-Phase FDE Learning Roadmap
description: Complete 11-phase Forward Deployed Engineer learning path from Python, FastAPI, SQL, and ML to RAG, LangGraph agents, MCP, AI security, Azure cloud, and client delivery.
---

# Complete 11-Phase FDE Learning Roadmap

**Goal:** Become a production-ready **Forward Deployed Engineer (FDE)** by mastering software engineering, applied ML/AI, enterprise security, cloud operations, and customer consulting **in the right order**.

::: tip How to Use This Roadmap
Treat each phase as a build milestone—don't move forward just because you watched tutorials. Move forward when you can solve the practice questions and build the **Phase Project**.
:::

## Visual Learning Path

```mermaid
flowchart TD
    subgraph S1["Stage 1 — Software & AI Foundations"]
        direction LR
        P1["Phase 1\nPython, OOP & DSA"] --> P2["Phase 2\nFastAPI & Databases"] --> P3["Phase 3\nClassical ML & LLMs"]
    end

    subgraph S2["Stage 2 — Applied AI Systems"]
        direction LR
        P4["Phase 4\nRAG & Evals"] --> P5["Phase 5\nMultimodal & Graphs"] --> P6["Phase 6\nLangGraph & Agents"]
    end

    subgraph S3["Stage 3 — Enterprise Integrations & Cloud"]
        direction LR
        P7["Phase 7\nMCP & Enterprise Tools"] --> P8["Phase 8\nSecurity, IAM & ACLs"] --> P9["Phase 9\nAzure/Cloud & LLMOps"]
    end

    subgraph S4["Stage 4 — Delivery & Career"]
        direction LR
        P10["Phase 10\nFDE Consulting & ROI"] --> P11["Phase 11\nPortfolio & Interviews"]
    end

    S1 --> S2 --> S3 --> S4
```

---

## Phase Directory

| Phase | Focus Area | Primary Stack | Status |
| :---: | :--- | :--- | :--- |
| **[Phase 1](/roadmap/phase-01-foundations/)** | Programming & Software Engineering Foundations | Python, pytest, Git, Linux | **All 7 Live** |
| **[Phase 2](/roadmap/phase-02-backend-apis-databases/)** | Backend Engineering, APIs & Databases | FastAPI, PostgreSQL, Redis, ETL | **All 7 Live** |
| **[Phase 3](/roadmap/phase-03-ml-and-llm-engineering/)** | Classical ML & LLM Engineering Foundations | scikit-learn, XGBoost, LLM APIs, Pydantic | **All 7 Live** |
| **[Phase 4](/roadmap/phase-04-rag/)** | RAG (Retrieval-Augmented Generation) | pgvector, Qdrant, Hybrid Search, RAGAS | **All 9 Live** |
| **[Phase 5](/roadmap/phase-05-multimodal-and-knowledge-graphs/)** | Multimodal AI & Knowledge Graphs | VLMs, OCR, Speech, Neo4j, GraphRAG | **All 8 Live** |
| **[Phase 6](/roadmap/phase-06-ai-agents/)** | AI Agents & Agentic Workflows | Tool Calling, LangGraph, HITL | **All 9 Live** |
| **[Phase 7](/roadmap/phase-07-mcp-and-enterprise-integrations/)** | MCP & Enterprise Integrations | MCP Servers/Clients, Slack, Jira, CRM | **All 5 Live** |
| **[Phase 8](/roadmap/phase-08-security-identity-governance/)** | Security, Identity & Enterprise AI Governance | OAuth2/OIDC, RBAC, RAG ACLs, Guardrails | **All 8 Live** |
| **[Phase 9](/roadmap/phase-09-cloud-devops-llmops/)** | Cloud, DevOps & Production Engineering | Docker, **Azure** (+ AWS/GCP), Terraform, LLMOps | **All 8 Live** |
| **[Phase 10](/roadmap/phase-10-fde-consulting-and-delivery/)** | FDE Business, Consulting & Customer Engineering | Discovery, BRD/SDD/TDD/SOW, POCs, ROI | **All 6 Live** |
| **[Phase 11](/roadmap/phase-11-portfolio-and-interviews/)** | Portfolio & Job Preparation | 3 Capstones, System Design, FDE Loops | **All 4 Live** |

---

## Parallel Tracks

- **[DSA Question Bank →](/dsa/)** — Practice pattern-by-pattern coding problems alongside Phases 1–11 (with intuition, optimal Python code, and LeetCode links).
- **[CS Core, LLD & HLD System Design →](/system-design/)** — Master Operating Systems, DBMS internals, Networking, Python Design Patterns/LLD, and Classic + AI System Design (HLD).
- **[Capstone Projects Hub →](/projects/)** — Cloneable demo repos with customization checklists so your GitHub stands out to recruiters.
