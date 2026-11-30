# 9.2 Cloud Architecture & Deployment (Azure, AWS & GCP)

## Why an FDE Needs This

Most enterprise FDE clients standardize on **Microsoft Azure** (Entra ID + Azure OpenAI + Container Apps + Azure PostgreSQL), while startups and tech teams often run **AWS** or **GCP**. Understanding the shared cloud primitives—compute, private networking, managed Postgres, secrets vaults, and HTTPS ingress—lets you deploy cleanly onto **any** client cloud.

---

## Core Topics Checklist

- **Managed Container Compute:** **Azure Container Apps** (primary serverless containers) / AWS ECS Fargate / GCP Cloud Run vs. **Virtual Machines** (Azure VM / AWS EC2)
- **Private Cloud Networking:** Azure **VNet** / AWS **VPC**, public vs. private subnets, **Managed Identity** + **Key Vault**, **Azure Private Link / AWS PrivateLink**
- **Deploying FastAPI + Postgres Cleanly:** Push image to registry -> inject secrets from Key Vault -> enable HTTPS ingress + `/health` readiness probe
- **VM / EC2 Docker Deployment Workflow:** Installing Docker on Ubuntu VM, pulling registry image, opening port `8000` / TLS reverse proxy (`Nginx`/`Caddy`)

---

## 1. Enterprise Cloud Reference Architecture (Azure-First)

```mermaid
flowchart LR
    User["Employee / Slack / Web"] -- "HTTPS :443" --> ACA["Azure Container Apps\n(FastAPI + LangGraph :8000)"]
    ACA -- "Managed Identity" --> KV["Azure Key Vault"]
    ACA -- "Private VNet" --> AOAI["Azure OpenAI + Doc Intel"]
    ACA -- "Private Subnet + PgBouncer" --> PG[("Azure Database for PostgreSQL\n(pgvector)")]
    ACA -- "Private Subnet" --> Redis[("Azure Managed Redis")]
```

### Multi-Cloud Service Equivalents

| Capability | Azure *(Primary)* | AWS | GCP |
| :--- | :--- | :--- | :--- |
| **Serverless Containers** | **Azure Container Apps (ACA)** | AWS App Runner / ECS Fargate | **Cloud Run** |
| **Managed Postgres** | Azure Database for PostgreSQL | Amazon RDS for PostgreSQL | Cloud SQL for PostgreSQL |
| **Container Registry** | Azure Container Registry (ACR) | Amazon ECR | Artifact Registry |
| **Secrets Vault** | Azure Key Vault | AWS Secrets Manager | Secret Manager |
| **Managed LLMs** | Azure OpenAI / AI Foundry | Amazon Bedrock | Vertex AI |

---

## 2. Two Deployment Paths (Managed Containers vs. Single VM / EC2)

### Path A: Managed Containers (Recommended for Production)

- **Why ACA / Cloud Run / ECS wins:** Built-in HTTPS/TLS termination, zero OS patching, automatic scale-to-`N` replicas based on HTTP concurrency, zero-downtime revisions, and native `/health` probing.
- **Ingress setup:** Set target port to `8000`, enable HTTPS-only external ingress (or VNet-internal ingress for private bots), and bind secrets from Key Vault via Managed Identity.

### Path B: Direct VM / AWS EC2 Docker Deploy *(Fast Sandbox / Client VM)*

When deploying quickly to an Azure Linux VM or AWS EC2 instance:
1. Provision Ubuntu VM and lock Security Group / NSG inbound rules (allow `22` only from your IP, `443` via Nginx/Caddy reverse proxy—avoid leaving raw unencrypted `8000` open publicly in production!).
2. SSH in, install `docker.io`, pull your built image, and run detached with restart policy:
   ```bash
   sudo apt-get update && sudo apt-get install -y docker.io
   docker pull myuser/fde-api:latest
   docker run -d --restart unless-stopped -p 8000:8000 --env-file .env myuser/fde-api:latest
   ```

---

## Practice Questions

### Q1. You deploy a FastAPI container (`--port 8000`) onto an Azure VM / AWS EC2 instance, verify `curl localhost:8000/health` works inside SSH, yet external browsers time out. What two network settings are almost always responsible?
::: details Show Answer
1. **Cloud Firewall (NSG / AWS Security Group):** Inbound TCP rule for port `8000` (or `443` in front of a TLS reverse proxy) isn't allowed yet.
2. **Loopback Binding:** The app inside the container bound to `127.0.0.1` instead of `--host 0.0.0.0`, dropping connections arriving over Docker's bridge interface.
:::

### Q2. Why does **Azure Container Apps** (or Cloud Run / ECS Fargate) beat running raw `docker run` on a single EC2/Azure VM for customer-facing AI APIs?
::: details Show Answer
A single VM gives you zero automatic HTTPS certificates, OS security patching burden, manual log shipping, downtime during container restarts, and no auto-scaling on traffic spikes. Managed container platforms handle TLS, rolling revisions, health checks, and horizontal scaling automatically.
:::

---

**Next:** [9.3 CI/CD Pipelines (GitHub Actions) →](/roadmap/phase-09-cloud-devops-llmops/03-cicd-and-github-actions)
