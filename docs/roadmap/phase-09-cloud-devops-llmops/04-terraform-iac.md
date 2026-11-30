# 9.4 Infrastructure as Code (Terraform)

## Why an FDE Needs This

Clicking through 18 screens in the Azure Portal (`create VNet -> create Postgres -> set firewall -> create Key Vault -> configure Container App`) works once for a demo—and fails completely when the client asks to **reproduce the exact environment in `staging` and `prod`**, or pass a SOC2 infrastructure audit! **Terraform** defines cloud infrastructure as version-controlled, reviewable code.

---

## Core Topics Checklist

- **Core Workflow:** `terraform init` -> **`terraform plan`** (always preview exact diffs!) -> `terraform apply` -> `terraform destroy`
- **Declarative State (`tfstate`):** Tracking real-world cloud resource IDs, using **Remote State** (Azure Blob Storage / S3 with locking) instead of local laptops
- **Never Commit State or Secret `.tfvars`:** `terraform.tfstate` stores plaintext initial passwords/keys in JSON—keep it in encrypted remote storage, NEVER in Git!
- **Modularity & Environments:** Parameterizing `dev` vs. `prod` SKUs via `variables.tf` and reusable `modules/`

---

## 1. Example Azure Container + PostgreSQL Skeleton (`main.tf`)

```hcl
terraform {
  required_version = ">= 1.6"
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "stfdetfstate"
    container_name       = "tfstate"
    key                  = "fde-prod.tfstate"
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "app" {
  name     = "rg-fde-${var.env}"
  location = var.location
}

resource "azurerm_container_app_environment" "env" {
  name                = "cae-fde-${var.env}"
  location            = azurerm_resource_group.app.location
  resource_group_name = azurerm_resource_group.app.name
}
```

---

## 2. Production Terraform Safety Rules

1. **Never Run `terraform apply` Without Reading `terraform plan` First:** A single 1-line rename of a `postgresql_flexible_server` resource name tells Terraform to **destroy your production database and recreate an empty one!** Watch carefully for `# forces replacement` in `plan` output (and set `prevent_destroy = true` on stateful databases!).
2. **Separate State per Environment (`dev` vs. `prod`) + Remote Locking:** If two engineers run `apply` simultaneously against local or unlocked state files, cloud infrastructure corrupts; Azure Blob backend leases lock state cleanly during runs.

---

## Practice Questions

### Q1. An engineer changes the resource logical label or `location` on a production Azure PostgreSQL block in Terraform, runs `terraform apply -auto-approve` in CI without inspecting `plan`, and wipes all customer records! How do you prevent this?
::: details Show Answer
1. Add **`lifecycle { prevent_destroy = true }`** on all stateful production databases and storage accounts so Terraform aborts rather than deleting data.
2. Require `terraform plan` review in Pull Requests before manual approval on production `apply`.
:::

### Q2. Why must `terraform.tfstate` always be listed in `.gitignore` and stored in an encrypted remote backend (Azure Storage / S3)?
::: details Show Answer
Terraform state files contain plaintext resource outputs, connection strings, and initial admin secrets—committing `.tfstate` leaks credentials into Git, and local state cannot be safely shared or locked across a team.
:::

---

**Next:** [9.5 Kubernetes Essentials →](/roadmap/phase-09-cloud-devops-llmops/05-kubernetes-basics)
