# 9.3 CI/CD Pipelines (GitHub Actions)

## Why an FDE Needs This

Manual `docker build` + `ssh` deploys from a developer's laptop inevitably ship untested code, forget database migrations, or miss a dirty local file. A clean **GitHub Actions CI/CD pipeline** guarantees every Pull Request passes **Ruff linting, `pytest` suites, Docker build, and security scans**, and deploys cleanly using immutable commit-SHA tags with instant rollback.

---

## Core Topics Checklist

- **Continuous Integration (CI on every PR):** Ruff (`check` + `format --check`), `pytest` unit/API suite, Docker build check
- **Continuous Deployment (CD on `main` merge):** Tag image with **`git_sha`** (never `:latest` alone!), push to ACR/ECR, run **Alembic `upgrade head`** safely *before* shifting traffic, and update Container App revision
- **Zero-Static-Secret Cloud Auth (OIDC):** Authenticating GitHub Actions to Azure/AWS with short-lived **OIDC Workload Federation** instead of pasting long-lived JSON/IAM secrets into GitHub!
- **Safe Rollbacks:** Keeping previous revision images warm so rolling back broken deploys takes 10 seconds

---

## 1. Production CI/CD Flow

```mermaid
flowchart TD
    subgraph CI["Continuous Integration"]
        direction LR
        PR["Pull Request"] --> Checks["ruff check -> pytest"] --> Merge["Merge to main"]
    end

    subgraph CD["Continuous Deployment"]
        direction LR
        Build["Build :$GITHUB_SHA"] --> Push["Push ACR/ECR (OIDC)"] --> Mig["alembic upgrade head"] --> Roll["Zero-Downtime Rollout"]
    end

    CI --> CD
```

---

## 2. Clean GitHub Actions Workflow (`.github/workflows/deploy.yml`)

```yaml
name: CI and Deploy

on:
  pull_request:
  push:
    branches: [main]

permissions:
  id-token: write   # Enables passwordless OIDC login to Azure / AWS
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -r requirements.txt pytest ruff
      - run: ruff check .
      - run: pytest -q

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build and push immutable SHA image
        run: |
          IMAGE="$REGISTRY/fde-api:$GITHUB_SHA"
          docker build -t "$IMAGE" .
          docker push "$IMAGE"
```

---

## 3. Two Classic CI/CD Gotchas With Databases

1. **Tag Images with Commit SHA (`:7dc838e`), Never Just `:latest`:** Orchestrators won't notice an update if the tag stays `:latest`, and you cannot easily identify or roll back to the exact previous build.
2. **Backward-Compatible DB Migrations:** Because the old and new API containers overlap briefly during rolling updates, avoid destructive column drops (`DROP COLUMN`) in the same deploy that removes references in code—split into two safe steps (**expand -> migrate code -> contract**)!

---

## Practice Questions

### Q1. During a rolling deploy, Container App v2 adds `NOT NULL` column `tenant_tier` via Alembic, while Container v1 is still serving 50% of live traffic for 60 seconds without supplying `tenant_tier` on `INSERT`. What happens?
::: details Show Answer
Every `INSERT` from still-running v1 containers crashes with PostgreSQL `null value in column "tenant_tier" violates not-null constraint`! **Fix (Expand-Contract):** Deploy 1 adds `tenant_tier` as **nullable (or with a server `DEFAULT`)**; Deploy 2 rolls out v2 code populating it everywhere; only Deploy 3 (after v1 is gone) tightens `NOT NULL`.
:::

### Q2. Why use GitHub **OIDC (`id-token: write`)** instead of pasting a long-lived `AZURE_CREDENTIALS` JSON service-principal secret into GitHub Repository Secrets?
::: details Show Answer
Static service-principal secrets never expire automatically and become full-access breach targets if leaked. **OIDC federation** issues a short-lived cryptographic token scoped strictly to that single GitHub repository and branch during that workflow run—zero static keys to rotate or leak.
:::

---

**Next:** [9.4 Infrastructure as Code (Terraform) →](/roadmap/phase-09-cloud-devops-llmops/04-terraform-iac)
