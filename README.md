# FDE Roadmap — Open-Source Forward Deployed Engineer Curriculum

> A free, phase-wise learning resource and interview prep handbook for becoming a **Forward Deployed Engineer (FDE)** — from Python, DSA, and FastAPI to Classical ML, LLMs, RAG, Agents, MCP, AI Security, Azure-first Cloud/LLMOps, and Client Consulting.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

---

## Why This Exists

Most prep resources split into two incomplete camps:
1. **Generic SWE Prep** — heavy on LeetCode, blind to production AI, RAG evaluations, MCP integrations, enterprise AI security, and client delivery.
2. **Hype-Driven AI Courses / Ebooks** — expensive, shallow tutorials that skip engineering foundations, testing, permissions, and business ROI.

This project brings everything together in **one clear, 100% free, open-source roadmap**:
- **Opinionated Stack:** **Python** as the single core language; **Azure-first** for enterprise cloud (with **AWS** and **GCP** equivalents mapped alongside).
- **11 Sequenced Phases + Classical ML:** Learn in the right order and build a checkpoint project at the end of every phase.
- **Dedicated DSA Question Bank:** Curated coding patterns with intuition, brute-force vs. optimal Python solutions, and LeetCode practice links.
- **Cloneable Phase Capstone Repos:** Separate starter repositories designed to be forked, customized, and showcased to recruiters.
- **Medium Deep-Dives:** Concise explanations on-site, paired with long-form Medium articles wherever deeper architectural context helps.

---

## Complete 11-Phase Roadmap

| Phase | Focus Area | Status |
| :--- | :--- | :--- |
| **Phase 1** | Programming & Software Engineering Foundations (Python, OOP, DSA, Testing, Git, Linux) | Starter Live |
| **Phase 2** | Backend Engineering, APIs & Databases (HTTP, FastAPI, SQL, PostgreSQL, Redis, ETL) | Coming Soon |
| **Phase 3** | Classical ML & LLM Engineering Foundations (Regression, XGBoost, Metrics, LLMs, Prompts, Context) | Starter Live |
| **Phase 4** | RAG — Retrieval-Augmented Generation (Chunking, Embeddings, Vector DBs, Hybrid Search, Eval) | Coming Soon |
| **Phase 5** | Multimodal AI & Knowledge Graphs (VLMs, OCR, Audio/Video, Neo4j, GraphRAG) | Coming Soon |
| **Phase 6** | AI Agents & Agentic Workflows (Tool Calling, LangGraph, Memory, Multi-Agent, HITL) | Coming Soon |
| **Phase 7** | MCP & Enterprise Integrations (MCP Servers/Clients, Slack, Jira, CRM, Legacy Systems) | Coming Soon |
| **Phase 8** | Security, Identity & Enterprise AI Governance (IAM/SSO, Prompt Injection, RAG ACLs, Guardrails) | Coming Soon |
| **Phase 9** | Cloud, DevOps & Production Engineering (Docker, Azure/AWS/GCP, CI/CD, Terraform, K8s, LLMOps) | Coming Soon |
| **Phase 10** | FDE Business, Consulting & Customer Engineering (Discovery, BRD/SDD/TDD/SOW, Demos, ROI) | Coming Soon |
| **Phase 11** | Portfolio & Job Preparation (3 Production Capstones, System Design, FDE Interviews) | Coming Soon |

Plus: **[DSA Question Bank](./docs/dsa/index.md)** (Patterns + FDE Practical Coding) and **[Capstone Projects Hub](./docs/projects/index.md)**.

---

## Run the Docs Site Locally

Requires **Node.js 18+**.

```bash
npm install
npm run docs:dev
```

Build static production output (for Vercel / GitHub Pages):

```bash
npm run docs:build
npm run docs:preview
```

---

## Contributing

Contributions are welcome under the [MIT License](./LICENSE)—especially typo fixes, additional LeetCode/FDE problem edge cases, and AWS/GCP mapping improvements.
