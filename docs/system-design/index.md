---
title: CS Core, LLD & HLD System Design
description: Master Operating Systems, DBMS internals, Computer Networking, Python SOLID design patterns (LLD), and classic + enterprise AI system design (HLD) interviews.
---

# CS Core, LLD & HLD System Design

**Goal:** Master the Operating Systems, DBMS internals, Computer Networking, Low-Level Design (LLD), and High-Level Distributed & AI System Design concepts tested in Big Tech FDE interviews and needed in production.

---

## Track Map

```mermaid
flowchart LR
    CS["CS Core\nOS · DBMS Internals · Networking"] --> LLD["Low-Level Design\nSOLID · GoF Patterns · Concurrency"]
    LLD --> HLD["High-Level Design\nCaching · Sharding · Queues · CAP"]
    HLD --> AI["AI & FDE Architectures\nChatGPT · Multi-Tenant RAG · Agents"]
```

---

## Modules

| Track | Module | Topics Covered | Link |
| :---: | :--- | :--- | :--- |
| **CS Core** | **Operating Systems** | Process/Thread states, PCB, context switching, CPU scheduling, mutex/semaphore/deadlocks, virtual memory, paging, LRU, thrashing | [Open OS →](/system-design/operating-systems) |
| **CS Core** | **DBMS Internals & Scaling** | ER -> Relational mapping, 1NF–BCNF, WAL atomicity/durability, isolation levels & MVCC, B+Trees, replication, partitioning/sharding, CAP | [Open DBMS →](/system-design/dbms-internals) |
| **CS Core** | **Computer Networking** | OSI/TCP-IP, DNS -> TCP -> TLS flow, HTTP/1.1 vs HTTP/2 vs HTTP/3, reverse proxies, L4/L7 load balancers, gRPC, WebSockets, VPC/VNet | [Open Networking →](/system-design/computer-networking) |
| **LLD** | **Design Patterns & Concurrency** | OOP relationships, SOLID/DRY/KISS/YAGNI, GoF patterns in Python, thread-safety, locks, thread pools, producer–consumer | [Open LLD Patterns →](/system-design/lld-patterns) |
| **LLD** | **LLD Machine Coding Problems** | 4-step LLD template + full Python designs: Thread-Safe LRU/TTL Cache, Rate Limiter, Pub/Sub Dispatcher, Multi-Source Connector / Parking Lot | [Open LLD Problems →](/system-design/lld-problems) |
| **HLD** | **HLD Building Blocks** | 4-step HLD framework, back-of-the-envelope sizing, caching topologies, consistent hashing, Bloom filters, queues/Kafka, Saga & circuit breakers | [Open HLD Fundamentals →](/system-design/hld-fundamentals) |
| **HLD** | **HLD Case Studies (Classic & AI)** | URL Shortener, Real-Time Chat, Payment/Idempotent API + **LLM Gateway**, **Enterprise Multi-Tenant RAG**, **Durable AI Agent Platform** | [Open Case Studies →](/system-design/hld-case-studies) |

---

## How This Connects to the 11-Phase Roadmap

- **[Phase 1.2–1.3](/roadmap/phase-01-foundations/02-intermediate-python)** covers practical Python OOP, `asyncio`, and DSA -> deepen object architecture & thread safety in **LLD**.
- **[Phase 1.7](/roadmap/phase-01-foundations/07-linux-and-command-line)** covers practical Linux CLI -> understand kernels, scheduling, locks, and virtual memory in **OS**.
- **[Phase 2.1–2.7](/roadmap/phase-02-backend-apis-databases/)** covers HTTP, FastAPI, SQL, PostgreSQL & Redis -> master WAL, B+Trees, sharding, CAP, and distributed scaling in **DBMS Internals**, **Networking**, and **HLD**.
