# Phase 9 — Cloud, DevOps & Production Engineering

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

## Syllabus & Module Status

| # | Module | Status | Link |
| :---: | :--- | :--- | :--- |
| **9.1** | **Docker & Containers** (layer-cached FastAPI `Dockerfile`, non-root user, `.dockerignore`, Compose) | **Live** | [Open 9.1 →](/roadmap/phase-09-cloud-devops-llmops/01-docker-and-containers) |
| **9.2** | **Cloud Architecture & Deployment** (**Azure Container Apps**, VNet/Private Link, Key Vault + EC2/Cloud Run) | **Live** | [Open 9.2 →](/roadmap/phase-09-cloud-devops-llmops/02-cloud-deployment-azure-aws-gcp) |
| **9.3** | **CI/CD Pipelines (GitHub Actions)** (Ruff, `pytest`, immutable SHA builds, OIDC, safe migrations) | **Live** | [Open 9.3 →](/roadmap/phase-09-cloud-devops-llmops/03-cicd-and-github-actions) |
| **9.4** | **Infrastructure as Code (Terraform)** (remote Azure Blob state locking, `plan` checks, `prevent_destroy`) | **Live** | [Open 9.4 →](/roadmap/phase-09-cloud-devops-llmops/04-terraform-iac) |
| **9.5** | **Kubernetes Essentials** (Pods, Deployments, `readinessProbe` vs. `livenessProbe`, `OOMKilled`, `kubectl`) | **Live** | [Open 9.5 →](/roadmap/phase-09-cloud-devops-llmops/05-kubernetes-basics) |
| **9.6** | **Observability & Load Testing** (**OpenTelemetry** spans, `p95`/`p99`, structured logs, `Locust`) | **Live** | [Open 9.6 →](/roadmap/phase-09-cloud-devops-llmops/06-observability-and-reliability) |
| **9.7** | **LLMOps & AI Observability (Langfuse)** (trace spans, token/cost attribution, dataset promotion) | **Live** | [Open 9.7 →](/roadmap/phase-09-cloud-devops-llmops/07-llmops-and-langfuse) |
| **9.8** | **Model Gateways & Self-Hosting** (**`LiteLLM`** routing/failover, **`vLLM`** PagedAttention, `Ollama`) | **Live** | [Open 9.8 →](/roadmap/phase-09-cloud-devops-llmops/08-model-gateways-and-self-hosting) |

## Phase 9 Checkpoint Project

> **Dockerize and deploy your AI system to Azure** (Container Apps + Azure Postgres + Key Vault) with a GitHub Actions CI/CD pipeline, OpenTelemetry metrics, and Langfuse LLM tracing.
