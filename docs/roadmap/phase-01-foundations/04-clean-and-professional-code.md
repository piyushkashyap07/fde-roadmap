# 1.4 Clean & Professional Code

## Why an FDE Needs This

Anyone can hack together a 400-line `script.py` notebook—but Forward Deployed Engineers hand codebases over to enterprise customer engineering teams. If configuration is hardcoded, logs are missing, secrets leak into `.py` files, or dependencies live in someone's head instead of `pyproject.toml`, your project fails handoff and security review.

---

## Core Topics Checklist

- **Modular Architecture:** Splitting `config`, `schemas`, `connectors`, `services`, and `api` cleanly instead of one giant script
- **Design Principles:** DRY (without over-abstracting) & practical **SOLID** (Single Responsibility & Dependency Inversion for swappable connectors)
- **Structured Logging:** Python `logging` levels, context fields (`request_id`, `tenant_id`, latency), replacing `print()`
- **Configuration & Secrets:** `.env` + **`pydantic-settings`**, failing fast at startup when env vars are missing
- **Packaging & Tooling:** `pyproject.toml`, **Ruff** (lint + format in milliseconds), and static type checking (`mypy` / `pyright`)

---

## 1. Practical Project Layout

```text
client-rag-service/
├── pyproject.toml          # Project metadata, dependencies, Ruff & pytest config
├── .env.example            # Safe template (NEVER commit real .env secrets!)
├── src/
│   └── app/
│       ├── __init__.py
│       ├── config.py       # Typed Pydantic settings loaded from environment
│       ├── logging_setup.py
│       ├── connectors/     # SharePoint, Postgres, Azure OpenAI clients
│       ├── services/       # Pure business/retrieval logic
│       └── main.py         # FastAPI / CLI entrypoint
└── tests/
    └── test_ingestion.py
```

---

## 2. Typed Config with `pydantic-settings` (Fail Fast at Startup)

Never scatter `os.getenv("API_KEY")` across 12 files where missing keys fail 20 minutes into a job. Validate every setting once on boot:

```python
from functools import lru_cache
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "dev"
    database_url: str = Field(..., min_length=10)
    azure_openai_api_key: SecretStr  # Never printed in repr() or tracebacks!
    request_timeout_s: float = 15.0


@lru_cache
def get_settings() -> Settings:
    return Settings()
```

---

## 3. Structured Logging (Never `print()` in Production)

`print()` drops timestamps, severity levels, and log filtering in Azure Monitor / CloudWatch. Use Python's `logging` module with clear key-value context:

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("fde.ingestion")


def sync_tenant(tenant_id: str, count: int) -> None:
    logger.info("tenant_sync_completed tenant_id=%s docs=%d", tenant_id, count)
    # Never log API keys, passwords, or raw customer PII!
```

---

## 4. Practical SOLID & Clean Code Rules for FDEs

- **Single Responsibility (SRP):** Keep HTTP parsing (FastAPI route), external API transport (`httpx` client), and business logic separate—so you can unit-test business rules without spinning up a server.
- **Dependency Inversion (DIP):** Business services depend on an **interface (`Protocol` or `abc.ABC`)**, not a concrete vendor SDK—making it trivial to swap `AzureBlobStore` for `LocalDiskStore` in tests or `S3Store` for the next client.
- **Keep functions shallow:** Use early returns / guard clauses instead of 4 levels of nested `if/else`.

---

## 5. `pyproject.toml` + Ruff Linting & Formatting

Standardize dependencies, formatting, and lint rules in one `pyproject.toml` file:

```toml
[project]
name = "client-rag-service"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "fastapi>=0.115",
    "pydantic-settings>=2.6",
    "httpx>=0.28",
]

[project.optional-dependencies]
dev = ["pytest>=8.0", "ruff>=0.8"]

[tool.ruff]
line-length = 100
target-version = "py311"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B"]  # pycodestyle, pyflakes, isort, pyupgrade, bugbear
```

```bash
ruff check . --fix    # Auto-fix unused imports, sort imports, catch common bugs
ruff format .         # Fast deterministic formatting (Black-compatible)
```

---

## Practice Questions

### Q1. Why use `SecretStr` from Pydantic instead of a plain `str` for `azure_openai_api_key` in `Settings`?
::: details Show Answer
Printing, logging, or dumping `Settings` with a plain `str` exposes the plaintext credential (`'sk-...'`) in logs and error reports. `SecretStr` masks it as `SecretStr('**********')` unless explicitly unwrapped via `.get_secret_value()`.
:::

### Q2. Why should you avoid `from module import *` and mutable global singletons inside libraries/services?
::: details Show Answer
`import *` hides where symbols originate and silently shadows names. Mutable module globals break test isolation and create subtle race conditions across concurrent async requests—explicit imports and dependency injection (`Depends` or factory functions) avoid both.
:::

---

**Next:** [1.5 Testing with `pytest` →](/roadmap/phase-01-foundations/05-testing)
