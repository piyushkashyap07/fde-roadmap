---
title: About FDE Roadmap
description: Meet the maintainer behind FDE Roadmap, review the curriculum methodology and editorial standards, and submit feedback or issue reports.
---

# About FDE Roadmap

**FDE Roadmap** is an open-source, MIT-licensed learning handbook built to bridge the gap between generic coding interview prep and real-world **Forward Deployed Engineer (FDE)** work.

While many resources treat LeetCode, backend engineering, applied AI, cloud security, and client consulting as separate worlds, an FDE is expected to connect all of them on customer engagements—from whiteboarding architecture and scoping requirements to shipping secure, observable AI systems into production.

---

## Maintainer & Authorship

FDE Roadmap is created and maintained by **Piyush Kashyap** ([GitHub @piyushkashyap07](https://github.com/piyushkashyap07)).

- **Open Source:** The complete curriculum source lives in [piyushkashyap07/fde-roadmap](https://github.com/piyushkashyap07/fde-roadmap) under the [MIT License](https://github.com/piyushkashyap07/fde-roadmap/blob/main/LICENSE).
- **No Paywall, No Tracking:** Every phase, DSA solution, and system design guide is freely readable with zero login gates, ads, or third-party tracking scripts.

---

## Curriculum Methodology

Every module follows four deliberate engineering constraints:

1. **Single Primary Stack (Python + Azure-First):** Instead of jumping across five languages, all code examples standardize on modern **Python** (`FastAPI`, `Pydantic v2`, `SQLAlchemy`, `pytest`, `LangGraph`, Python `mcp` SDK) and **Azure** enterprise primitives—with direct **AWS** and **GCP** service equivalents mapped alongside.
2. **Sequenced From Foundations to Delivery:** Concepts build in order across **11 Phases (78 modules)** so learners understand HTTP, SQL indexing, and async I/O before debugging RAG latency, agent loops, or Kubernetes deployments.
3. **Production Constraints First:** Modules explicitly cover failure modes, document-level ACLs, PII redaction, evaluation metrics (RAGAS, trace-based evals), cost/latency budgets, and *When Not to Use* trade-offs rather than demo-only happy paths.
4. **CS Core & Interview Readiness Included:** The curriculum pairs applied AI with a complete **[150-Problem DSA Question Bank](/dsa/)** and **[CS Core, LLD & HLD System Design](/system-design/)** guides (Operating Systems, DBMS internals, Computer Networking, SOLID patterns, Machine Coding, and Distributed/AI Architectures).

---

## Editorial & Accuracy Standards

- **Version-Aware Code:** Examples target current Python (`3.11+`), FastAPI, Pydantic v2, SQLAlchemy 2.x, and current SDK patterns. When libraries break APIs, modules are updated directly in Git.
- **Curated External References:** Recommended readings and videos point to primary documentation, engineering deep-dives, and canonical CS/system design courses rather than sponsored content.
- **Transparent Status:** Upcoming sections (such as the **[3 Flagship Capstone Projects](/projects/)**) are clearly labeled *Coming Soon* until full runnable repositories and tests are ready.

---

## Feedback, Bug Reports & Topic Requests

Reader feedback directly shapes fixes and new sections. You can reach out in two ways:

- **Spotted a typo, broken link, or outdated SDK call?**
  Open a quick issue on GitHub: **[Report an Issue on GitHub →](https://github.com/piyushkashyap07/fde-roadmap/issues)**
- **Contribute an improvement or AWS/GCP note:**
  Check the repository and submit a PR: **[View Repository →](https://github.com/piyushkashyap07/fde-roadmap)**

---

Ready to dive in? Start with **[Complete 11-Phase Map →](/roadmap/)** or jump into **[System Design & CS Core →](/system-design/)**.
