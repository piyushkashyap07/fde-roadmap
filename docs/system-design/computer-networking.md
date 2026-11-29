# Computer Networking (CS Core)

## Why an FDE Needs This

Every customer deployment crosses firewalls, DNS resolvers, TLS handshakes, reverse proxies, load balancers, and cloud Virtual Networks (`VNet` / `VPC`). When a private-link webhook fails, an SSE stream cuts off at a reverse proxy after 60 seconds, or an API Gateway throws `504 Gateway Timeout`, Computer Networking fundamentals give you the exact mental model to pinpoint the layer at fault.

---

## Core Topics Checklist

- **Layered Architecture:** OSI 7-layer vs. TCP/IP 4-layer model (Application, Transport, Network, Link)
- **URL-to-Screen Journey:** DNS recursive resolution -> TCP 3-way handshake -> TLS handshake -> HTTP request/response
- **Transport Protocols:** **TCP vs. UDP**, Head-of-Line blocking
- **HTTP Evolution & Real-Time Protocols:** HTTP/1.1 vs. HTTP/2 (multiplexing) vs. HTTP/3 (QUIC), **WebSockets**, **SSE**, **gRPC + Protobuf vs. REST/JSON**
- **Edge & Traffic Infrastructure:** Forward Proxy vs. **Reverse Proxy**, **L4 vs. L7 Load Balancing** (+ algorithms), **API Gateway**, **CDN**
- **Cloud Networking:** Subnets (public vs. private), NAT Gateway, Security Groups / NSGs, Private Endpoints

---

## 1. What Happens When You Call `https://api.acme.com/v1/chat`

```mermaid
sequenceDiagram
    participant Client
    participant DNS as DNS Resolver
    participant Edge as Reverse Proxy / LB (TLS)
    participant App as FastAPI Pods (:8000)

    Client->>DNS: 1. Resolve api.acme.com (A/AAAA record)
    DNS-->>Client: 20.42.10.5
    Client->>Edge: 2. TCP SYN -> SYN-ACK -> ACK (3-Way Handshake)
    Client->>Edge: 3. TLS 1.3 Handshake (Cert check + symmetric key)
    Client->>Edge: 4. Encrypted HTTP POST /v1/chat
    Edge->>App: 5. Forward over private VNet HTTP
    App-->>Client: 6. Streamed SSE tokens -> 200 OK
```

---

## 2. TCP vs. UDP & HTTP/1.1 vs. HTTP/2 vs. HTTP/3

| Protocol | Guarantee | Trade-Off / Best Use |
| :--- | :--- | :--- |
| **TCP** | Ordered, reliable byte stream with ACKs & retransmission | HTTP/REST, PostgreSQL, Redis, gRPC (HTTP/2) |
| **UDP** | Unordered datagrams, zero handshake / head-of-line delay | DNS queries, live video/voice WebRTC, **QUIC (HTTP/3)** |

- **HTTP/1.1:** One active request per TCP connection (browsers open ~6 parallel connections; text headers repeated).
- **HTTP/2:** Binary framing + **multiplexing** many concurrent streams over one TCP connection + HPACK header compression (powers **gRPC**). Still suffers TCP packet-loss head-of-line blocking.
- **HTTP/3 (QUIC over UDP):** Independent encrypted streams inside UDP—losing one packet only pauses *that* stream, cutting mobile/lossy tail latency dramatically.

### REST/JSON vs. gRPC/Protobuf vs. WebSockets vs. SSE

- **REST + JSON:** Human-readable, universal browser/webhook support (default for external enterprise APIs).
- **gRPC + Protocol Buffers:** Strongly typed binary schema over HTTP/2—much smaller payloads and faster parsing for **internal microservice-to-microservice** calls.
- **SSE (`text/event-stream`):** Unidirectional server-to-client HTTP stream (ideal for ChatGPT/LLM token streaming through standard proxies).
- **WebSockets (`ws://` / `wss://`):** Full-duplex persistent connection after an HTTP `101 Switching Protocols` upgrade (real-time voice, collaborative cursors, chat presence).

---

## 3. Forward Proxy vs. Reverse Proxy vs. Load Balancer vs. API Gateway

| Component | Who It Protects / Sits In Front Of | Primary Responsibility |
| :--- | :--- | :--- |
| **Forward Proxy** | **Client** (outbound traffic) | Filters outbound employee internet access, hides client IP |
| **Reverse Proxy** (`Nginx`, `Envoy`) | **Backend Servers** (inbound) | TLS termination, gzip compression, buffering, static caching |
| **Load Balancer** | Pool of backend replicas | Health checks + traffic distribution (**Round Robin**, **Least Connections**, **IP/Consistent Hash**) |
| **API Gateway** | Multiple microservices | Auth (JWT/API key validation), rate limiting, request transformation, routing (`/rag/*`, `/billing/*`) |
| **CDN** | Static / edge-cacheable assets | Serves JS/images/docs from edge POPs closest to the user (lowest RTT) |

### L4 (Transport) vs. L7 (Application) Load Balancing

- **L4 Load Balancer:** Routes solely on IP + TCP/UDP port (ultra-fast packet forwarding, blind to URLs/headers).
- **L7 Load Balancer:** Terminates TLS, reads HTTP path/headers/cookies, and routes `/api/predict` vs. `/static` differently—slightly higher CPU, vastly smarter routing.

---

## 4. Enterprise Cloud Networking (Azure VNet / AWS VPC Basics)

In production enterprise deployments, databases **must never have public internet IPs**:
- **Public Subnet:** Hosts only Load Balancers / Bastion / NAT Gateways.
- **Private Subnet:** Hosts FastAPI containers, Celery/Redis workers, and **PostgreSQL**—reachable only over private internal IPs (`10.x.x.x`) or **Azure Private Link / AWS PrivateLink**.
- **NSG / Security Group:** Stateful virtual firewall allowing only specific port/source pairs (e.g., PostgreSQL port `5432` open *only* to the App subnet, never `0.0.0.0/0`).

---

## Practice Questions

### Q1. Streaming an LLM response over SSE (`StreamingResponse`) works cleanly on `localhost`, but behind Nginx in production tokens buffer for 20 seconds and arrive all at once—or disconnect at 60 seconds. Why?
::: details Show Answer
Reverse proxies (`Nginx`, cloud L7 LBs) default to **buffering upstream responses** (`proxy_buffering on`) until a buffer fills or the request ends, and enforce a 60s `proxy_read_timeout`. For SSE endpoints, disable proxy buffering (set `X-Accel-Buffering: no` header from FastAPI / `proxy_buffering off;` in Nginx) and raise read timeouts or emit periodic SSE keepalive comments (`: ping\n\n`).
:::

### Q2. What is the difference between a Load Balancer and an API Gateway, and when do teams put both in front of FastAPI services?
::: details Show Answer
A **Load Balancer** distributes network/HTTP traffic across healthy backend instances for high availability and scale. An **API Gateway** operates at the API contract layer—enforcing JWT authentication, per-tenant rate limits, API versioning, and routing paths across different microservices (often sitting right behind a cloud L4/L7 edge load balancer).
:::

---

**Next:** [LLD Foundations & Design Patterns →](/system-design/lld-patterns)
