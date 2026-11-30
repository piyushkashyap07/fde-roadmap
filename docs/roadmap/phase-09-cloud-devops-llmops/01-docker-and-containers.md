# 9.1 Docker & Containers

## Why an FDE Needs This

*"It works on my laptop!"* dies fast in enterprise environments. Client VMs run different Linux distros, Python versions, and system libraries. **Docker** packages your FastAPI app, exact Python runtime, and pinned dependencies into an immutable **OCI Container Image** so local dev, CI tests, and Azure production execute identically.

---

## Core Topics Checklist

- **Core Concepts:** `Dockerfile` (blueprint) -> **Image** (immutable layered artifact) -> **Container** (running isolated process) -> **Registry** (Docker Hub, Azure Container Registry `ACR`, GHCR)
- **Layer-Cached FastAPI `Dockerfile`:** Ordering `COPY requirements.txt` *before* `COPY . .` so Docker reuses cached dependency layers on code edits!
- **Security & Size Hygiene:** `-slim` base images, `.dockerignore` (never copy `.env` or `.git`!), running as a **non-root user**
- **Docker Compose:** Booting your full local stack (`FastAPI + PostgreSQL pgvector + Redis`) with named volumes and internal DNS

---

## 1. Layer-Cached Production FastAPI `Dockerfile`

Notice why `requirements.txt` is copied and installed **before** your application source code: changing one line in `app.py` skips re-downloading all Python packages and rebuilds in 2 seconds!

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# 1. Copy & install dependencies first (maximizes Docker layer cache hits)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 2. Copy application code
COPY . .

# 3. Run as non-root user in production
RUN useradd --create-home appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

# Bind 0.0.0.0 so container traffic from host/load-balancer reaches Uvicorn!
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

Always pair this with a clean **`.dockerignore`** so secrets and caches never enter images:

```txt
.env
.env.*
.venv/
__pycache__/
.git/
tests/
```

---

## 2. Essential Docker Lifecycle Commands

```bash
# Build & tag locally
docker build -t fde-api:v1.0.0 .

# Run locally mapping host port 8000 -> container port 8000 with env file
docker run --rm -p 8000:8000 --env-file .env fde-api:v1.0.0

# Push & pull via Container Registry (Docker Hub / ACR)
docker tag fde-api:v1.0.0 myregistry.azurecr.io/fde-api:v1.0.0
docker push myregistry.azurecr.io/fde-api:v1.0.0
```

---

## 3. Local Multi-Service Stack (`docker-compose.yml`)

```yaml
services:
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: devpassword
      POSTGRES_DB: fde_app
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]  # Persists DB across restarts!

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  api:
    build: .
    ports: ["8000:8000"]
    environment:
      DATABASE_URL: postgresql+psycopg://postgres:devpassword@postgres:5432/fde_app
      REDIS_URL: redis://redis:6379/0
    depends_on: [postgres, redis]

volumes:
  pgdata:
```

Notice inside Compose: `api` connects to **`postgres:5432`** and **`redis:6379`** (Docker's internal service DNS)—not `localhost`!

---

## Practice Questions

### Q1. Inside `docker-compose.yml`, an engineer sets `DATABASE_URL=postgresql://postgres:pw@localhost:5432/fde_app` for the `api` container, and FastAPI crashes with `Connection refused`. Why?
::: details Show Answer
Inside the `api` container, `localhost` refers to **the `api` container itself**, where no Postgres daemon is running! Services inside Docker Compose reach sibling containers by their **service name** (`@postgres:5432` and `redis://redis:6379`).
:::

### Q2. Why is putting `COPY . .` *above* `RUN pip install -r requirements.txt` inside a `Dockerfile` a slow dev/CI anti-pattern?
::: details Show Answer
Docker invalidates every layer **after** the first changed instruction. Putting `COPY . .` before `pip install` forces Docker to re-download and reinstall PyTorch, FastAPI, and every dependency from scratch whenever a single Python source line changes!
:::

---

**Next:** [9.2 Cloud Architecture & Deployment (Azure, AWS & GCP) →](/roadmap/phase-09-cloud-devops-llmops/02-cloud-deployment-azure-aws-gcp)
