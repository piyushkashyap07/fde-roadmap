# FDE Roadmap — Open-Source Forward Deployed Engineer Curriculum

> A structured, MIT-licensed learning handbook and interview prep track for becoming a **Forward Deployed Engineer (FDE)** — covering Python, Backend APIs, Classical ML, LLMs, RAG, Multimodal AI, AI Agents, MCP Integrations, AI Security, Azure-first Cloud/LLMOps, Client Consulting, 150 DSA Problems, and CS Core / System Design.

**Live Curriculum:** [https://fde-sandy.vercel.app/](https://fde-sandy.vercel.app/)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Live Docs](https://img.shields.io/badge/Live%20Site-fde--sandy.vercel.app-1d4ed8.svg)](https://fde-sandy.vercel.app/)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-yellow.svg)](https://buymeacoffee.com/piyushkashv)

---

## Why This Exists

Most prep resources split into two incomplete camps:
1. **Generic SWE Prep** — heavy on LeetCode, blind to production AI, RAG evaluations, MCP integrations, enterprise AI security, and client delivery.
2. **Surface-Level AI Tutorials** — focused on quick demos while skipping engineering foundations, testing, permissions, and business ROI.

This project brings everything together in **one clear, open-source curriculum**:
- **Opinionated Stack:** **Python** as the core language; **Azure-first** for enterprise cloud (with **AWS** and **GCP** equivalents mapped alongside).
- **11 Sequenced Phases (78 Modules Live):** Progress in order from software foundations to production AI, security, cloud deployment, and enterprise consulting.
- **Complete DSA 150 Question Bank:** All **150 problems across 18 patterns** with intuition, brute-force vs. optimal Python solutions, and practice links.
- **CS Core, LLD & HLD System Design:** Operating Systems, DBMS internals, Computer Networking, SOLID & Python Design Patterns, Machine Coding LLD, and HLD Classic + Enterprise AI case studies.
- **3 Original Flagship Capstones:** Production-style FDE builds with code, tests, evaluations, and case studies *(Coming Soon)*.

---

## Complete 11-Phase Roadmap

| Phase | Focus Area | Modules | Status | Live Link |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Programming & Software Engineering Foundations (Python, OOP, DSA, Ruff, `pytest`, Git, Linux) | 7 | **Live** | [Open Phase 1](https://fde-sandy.vercel.app/roadmap/phase-01-foundations/) |
| **2** | Backend Engineering, APIs & Databases (HTTP, FastAPI, Pydantic, SQL, PostgreSQL, Redis/MongoDB, ETL) | 7 | **Live** | [Open Phase 2](https://fde-sandy.vercel.app/roadmap/phase-02-backend-apis-databases/) |
| **3** | Classical ML & LLM Engineering Foundations (ML Evaluation, LLMs, APIs, Prompting, Structured Outputs, Context) | 7 | **Live** | [Open Phase 3](https://fde-sandy.vercel.app/roadmap/phase-03-ml-and-llm-engineering/) |
| **4** | RAG — Retrieval-Augmented Generation (Parsing, Chunking, Embeddings, `pgvector`/Qdrant, Hybrid Search, RAGAS) | 9 | **Live** | [Open Phase 4](https://fde-sandy.vercel.app/roadmap/phase-04-rag/) |
| **5** | Multimodal AI & Knowledge Graphs (VLMs, Document AI, Audio, Video, Neo4j & Cypher, GraphRAG) | 8 | **Live** | [Open Phase 5](https://fde-sandy.vercel.app/roadmap/phase-05-multimodal-and-knowledge-graphs/) |
| **6** | AI Agents & Agentic Workflows (Tool Calling, Patterns, LangGraph, Memory, Multi-Agent, HITL, Eval) | 9 | **Live** | [Open Phase 6](https://fde-sandy.vercel.app/roadmap/phase-06-ai-agents/) |
| **7** | MCP & Enterprise Integrations (MCP Architecture, Python Servers/Clients, Enterprise Connectors & Retries) | 5 | **Live** | [Open Phase 7](https://fde-sandy.vercel.app/roadmap/phase-07-mcp-and-enterprise-integrations/) |
| **8** | Security, Identity & Enterprise AI Governance (IAM/OIDC, Prompt Injection, PII, RAG ACLs, Sandboxing, Guardrails) | 8 | **Live** | [Open Phase 8](https://fde-sandy.vercel.app/roadmap/phase-08-security-identity-governance/) |
| **9** | Cloud, DevOps & Production Engineering (Docker, Azure/AWS/GCP, CI/CD, Terraform, K8s, OpenTelemetry, Langfuse, vLLM) | 8 | **Live** | [Open Phase 9](https://fde-sandy.vercel.app/roadmap/phase-09-cloud-devops-llmops/) |
| **10** | FDE Business, Consulting & Customer Engineering (Discovery, Feasibility, Architecture, BRD/SDD/TDD/SOW, Demos, ROI) | 6 | **Live** | [Open Phase 10](https://fde-sandy.vercel.app/roadmap/phase-10-fde-consulting-and-delivery/) |
| **11** | Portfolio & Job Preparation (Capstones Strategy, System Design Prep, Interview Loops & Case Rounds) | 4 | **Live** | [Open Phase 11](https://fde-sandy.vercel.app/roadmap/phase-11-portfolio-and-interviews/) |

### Companion Tracks

| Track | Scope | Status | Live Link |
| :--- | :--- | :--- | :--- |
| **DSA 150 Question Bank** | 150 curated problems across 18 interview patterns | **Live** | [Open DSA Bank](https://fde-sandy.vercel.app/dsa/) |
| **System Design & CS Core** | OS, DBMS, Networking, SOLID/LLD Patterns, Machine Coding, HLD | **Live** | [Open System Design](https://fde-sandy.vercel.app/system-design/) |
| **Capstone Projects** | 3 original production-style FDE codebases | **Coming Soon** | [View Hub](https://fde-sandy.vercel.app/projects/) |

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

## Support & Contributing

Contributions are welcome under the [MIT License](./LICENSE) — especially bug fixes, outdated SDK updates, edge cases, and AWS/GCP mapping improvements via [GitHub Issues](https://github.com/piyushkashyap07/fde-roadmap/issues) or Pull Requests.

If this roadmap helped you learn or prepare for an interview, you can support the work here: [Buy Me a Coffee](https://buymeacoffee.com/piyushkashv).

**Follow updates:** [LinkedIn](https://www.linkedin.com/in/piyush-kashyap-701062209/) · [Medium](https://medium.com/@piyushkashyap045) · [Instagram (`@genaixpiyush`)](https://www.instagram.com/genaixpiyush)
