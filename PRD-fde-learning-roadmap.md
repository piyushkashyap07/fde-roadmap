## Product Requirements Document: FDE Learning Roadmap Website (MVP)

**Author**: Founder / Maintainer
**Date**: 2026-11-29
**Status**: Draft

---

### 1. Summary

We are building a free, open-source (MIT) Forward Deployed Engineer (FDE) learning website using VitePress and pure Markdown, deployed on Vercel. It gives backend engineers and CS students one clear, step-by-step path from Python and DSA to production AI, enterprise security, Azure-first cloud, and client consulting, supported by deep-dive Medium articles and cloneable capstone repos.

---

### 2. Background

Demand for Forward Deployed Engineers and AI Solutions Engineers is growing, yet candidates face two broken options: generic software prep (LeetCode without AI, MCP, security, or consulting) or overpriced AI ebooks and scattered tutorials that skip production engineering. With ~700 existing Medium followers, this site creates a trusted, anti-hype distribution hub that genuinely helps learners transition into FDE roles while building an organic audience for future career impact and ethical monetization.

---

### 3. Objective

Ship a clean, zero-friction learning website that guides developers from foundational engineering to Big Tech FDE readiness and proves real learner impact over time.

**Key Results (Initial 90-Day Targets — *Assumptions until live baseline*):**
1. Publish the complete 11-phase skeleton + Classical ML + DSA Question Bank shell on Vercel (`v0.1`) within 1 week, with at least 2 full flagship modules live at launch.
2. Link and publish at least 1 supporting Medium deep-dive per week mapped directly to roadmap topics, reaching 100+ GitHub Stars in the first 90 days.
3. Collect at least 50 learner feedback and outcome responses (projects built, interviews cleared, domain switches) within 60 days after adding the Google Form.

---

### 4. Market Segment(s)

1. **Transitioning Backend & Software Engineers (Primary — P0):** Developers with 1–5+ years of coding/API experience aiming for Big Tech FDE or AI Solutions roles. Constraint: short on time; already know basic syntax and Git, so they need enterprise AI, security, consulting, and interview-level DSA fast.
2. **CS Students & Early-Career Developers (Secondary — P1):** Students and junior devs who want to learn production AI in the right order and build credible GitHub portfolios without paying for expensive courses or ebooks. Constraint: \$0 budget; easily overwhelmed by buzzwords and uncurated link lists.

---

### 5. Value Proposition(s)

#### Segment 1: Transitioning Backend & Software Engineers
* **Who:** Working backend/software engineers targeting Big Tech FDE roles.
* **Why:** Bridge the gap from traditional backend coding to full-loop FDE interviews (DSA + RAG/Agents + Enterprise Security + Client Discovery/ROI).
* **What before:** Generic SWE prep ignores AI/MCP/consulting; most AI tutorials stop at toy wrappers and skip Azure, permissions, and evaluations.
* **How:** Opinionated 11-phase Markdown curriculum (**Python-only, Azure-first** with AWS/GCP mappings), architecture diagrams, LeetCode-linked DSA bank, and Medium deep-dives with zero login wall.
* **What after:** They prepare systematically in one place, build enterprise-grade demos, and walk into FDE interviews confident in both code and client architecture.
* **Alternatives:** NeetCode/System Design Primer (no AI/FDE delivery) or paid bootcamps/ebooks (expensive, shallow). We win on free, enterprise-realistic depth.

> **Statement:** For transitioning backend engineers targeting Big Tech FDE roles, the FDE Learning Roadmap is a free open-source curriculum that connects DSA, production AI, Azure security, and client delivery in one sequence—unlike generic LeetCode prep or shallow paid courses.

#### Segment 2: CS Students & Early-Career Developers
* **Who:** CS students and self-taught junior devs building job-ready AI portfolios.
* **Why:** Learn software + AI engineering in the right order and ship real projects recruiters respect.
* **What before:** Falling into tutorial hell, buying hype-driven PDFs, or dumping broken notebooks onto GitHub.
* **How:** Ordered phases (Python/Testing/APIs/SQL before LLMs/RAG/Agents), collapsible practice Q&As, and separate cloneable Phase Demo repos with customization challenges.
* **What after:** They master fundamentals first, avoid scammy ebooks, and graduate with distinct, working projects they can explain and demo.
* **Alternatives:** Paid AI ebooks (costly, low rigor) or GitHub "Awesome" link dumps (no order or explanations). We win on clear order, worked solutions, and \$0 cost.

> **Statement:** For CS students entering AI engineering, the FDE Learning Roadmap is a free step-by-step guide with worked Q&As and cloneable demo projects—unlike paid AI ebooks or uncurated link lists.

---

### 6. Solution

#### 6.1 UX & Information Architecture (VitePress Style)
Modeled after clean technical documentation sites (like VitePress docs):
* **Landing Page:** Clear FDE promise, 11-phase overview cards (showing Live vs. Coming Soon status), and quick links to *Start Phase 1* or *DSA Question Bank*.
* **Top Navigation:** `Roadmap (Phases 1–11)` · `DSA Practice` · `Projects` · `Medium Articles` · `GitHub`.
* **Left Sidebar:** Hierarchical `Phase → Topic → Subtopic` navigation (`cleanUrls`, instant local search, dark/light mode, Prev/Next buttons).
* **Standard Topic Page Layout:**
  1. *Why an FDE Needs This* (job/interview relevance)
  2. *Core Explanation* (clear Markdown + Mermaid architecture diagrams)
  3. *Cloud Mapping* (Azure primary + AWS/GCP equivalents where relevant)
  4. *Questions & Practice* (LeetCode / FDE scenario prompts + collapsible `::: details` answers)
  5. *Go Deeper on Medium* (link to supporting Medium article)
* **DSA Question Bank Page Layout:** Grouped by pattern (*Arrays/Hashing, Sliding Window, Trees/Graphs, Practical FDE Coding*) with problem summary → intuition/logic → Brute Force vs. Optimal Python solution inside `::: details` → LeetCode link.

#### 6.2 Key Features (v0.1 MVP)
1. **11-Phase Syllabus + Classical ML Upgrade:** All 11 phases visible in the sidebar (with Classical ML integrated at the start of Phase 3 before LLMs).
2. **Modular Folder-Per-Topic Structure:** Clean `docs/phases/phase-XX-.../` and `docs/dsa/` folders so adding or updating a topic is a single `.md` edit.
3. **"Coming Soon" Page Pattern:** Unwritten subtopics show a clean status banner, topic outline, and links to existing Medium articles or GitHub Watch so visitors don't hit dead 404s.
4. **Separate Phase Capstone Repo Links:** Dedicated `Projects` section linking to external cloneable demo repos (built with customization checklists so student forks stay distinct).
5. **Built-in Search & Collapsible Answers:** Native VitePress local search and `::: details` blocks—no backend needed.

#### 6.3 Technology
* **Static Site Generator:** VitePress + `vitepress-plugin-mermaid` (pure Markdown/MDX, zero custom backend).
* **Hosting & License:** Free Vercel (`*.vercel.app` auto-deploy from GitHub `main`) under the **MIT License**.

#### 6.4 Assumptions and Open Questions *(From Red-Team)*
* **Assumption — Launch Order:** Shipping Phase 1 *plus* at least 1 high-intent AI/FDE module (e.g., Phase 4 RAG or Phase 7 MCP) and existing Medium links on Day 1 will retain P0 backend devs better than Phase 1 alone.
* **Open Question 1:** Which existing Medium articles can be linked immediately into Phases 3–10 on Day 1?
* **Open Question 2:** How many hours per week are available to author new topics vs. curating short FDE-takeaway links for commodity Phase 1–2 basics?
* **Open Question 3:** When should the 3-question Google Form be added—at initial launch on Phase overview pages, or only after the first 2–3 phases are complete?

---

### 7. Release

* **v0.1 (MVP — First Version, ~1 week):**
  * VitePress repo scaffolded in `FDE` with MIT license, Mermaid support, search, and Vercel deployment.
  * Full 11-phase + DSA Question Bank navigation live.
  * Phase 1 core + 1 flagship AI/FDE module + 5–10 starter DSA articles populated; remaining subtopics cleanly marked `"Coming Soon"` with any existing Medium article links attached.
* **v0.2+ (Phased Rollout — Ongoing, weekly cadence):**
  * Complete Phases 2–11 phase-by-phase alongside new Medium deep-dives.
  * Publish separate cloneable Phase Capstone Demo repos per completed phase.
  * Add Google Form for feedback/testimonials and surface verified `"Learner Outcomes"` on the homepage.
* **Explicit Non-Goals (Not Building in v0.1):**
  * User authentication, accounts, or backend database.
  * Analytics/tracking scripts (per current preference).
  * TypeScript/Node code tracks (Python only).
  * Paid tiers, paywalls, or downloadable ebooks.
