# Phase 9 — Cloud, DevOps & Production Engineering

::: info Status: Coming Soon
Detailed hands-on Azure deployment guides, Terraform templates, and Langfuse LLMOps labs are coming soon.
:::

**Goal:** Containerize, deploy, monitor, and operate reliable AI applications in enterprise cloud environments.

::: tip Cloud Strategy: Azure First, Multi-Cloud Ready
Most enterprise FDE clients run heavily on **Microsoft Azure**. We teach every pattern **Azure-first** and map the exact **AWS** and **GCP** equivalents alongside so your architecture skills transfer everywhere.
:::

## Enterprise Cloud Service Mapping

| Capability | Azure *(Primary)* | AWS | GCP |
| :--- | :--- | :--- | :--- |
| **Identity & Access** | Microsoft Entra ID / Azure RBAC | AWS IAM / Cognito | Cloud IAM |
| **Managed LLMs** | Azure OpenAI / Azure AI Foundry | Amazon Bedrock | Vertex AI |
| **Containers / Serverless** | Azure Container Apps / AKS / Functions | ECS / EKS / Lambda | Cloud Run / GKE / Cloud Functions |
| **Managed PostgreSQL** | Azure Database for PostgreSQL | Amazon RDS | Cloud SQL |
| **Object / Blob Storage** | Azure Blob Storage | Amazon S3 | Cloud Storage |
| **Secrets Management** | Azure Key Vault | AWS Secrets Manager | Secret Manager |
| **Logs & Monitoring** | Azure Monitor / Application Insights | CloudWatch | Cloud Logging / Monitoring |

---

## Planned Modules

- **9.1 Docker:** Containers, Dockerfiles, Compose, volumes, networks, image optimization.
- **9.2–9.3 Cloud Fundamentals & Deployment:** Compute, storage, networking (VNet/VPC), HTTPS, domains, secrets, deploying FastAPI + Postgres + containers (**Azure first**, plus AWS & GCP).
- **9.4 CI/CD:** GitHub Actions, automated `pytest` + Ruff linting, build/deploy pipelines, rollbacks.
- **9.5 Infrastructure as Code:** Terraform fundamentals, variables, modules, remote state.
- **9.6 Kubernetes Basics:** Pods, Deployments, Services, ConfigMaps, Secrets, scaling.
- **9.7–9.8 Production Reliability & Observability:** Load testing, latency, OpenTelemetry (logs, metrics, traces), alerts.
- **9.9–9.12 AI Observability, LLMOps & Serving:** Langfuse, LangSmith, prompt versioning, eval pipelines, semantic caching, LiteLLM gateways, vLLM & Ollama.

## Phase 9 Checkpoint Project

> **Dockerize and deploy your AI system to Azure** (Container Apps + Azure Postgres + Key Vault) with a GitHub Actions CI/CD pipeline, OpenTelemetry metrics, and Langfuse LLM tracing.
