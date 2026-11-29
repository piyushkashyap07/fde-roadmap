# 1.5 Testing with `pytest`

## Why an FDE Needs This

Enterprise deployments iterate fast—one client asks for a new permission rule, another changes a webhook payload. Without automated tests, every deploy requires 30 minutes of manual Postman/Swagger clicking and still breaks edge cases in production. Clean **`pytest`** unit + FastAPI API tests let you refactor confidently in seconds **without burning real LLM tokens or touching production databases**.

---

## Core Topics Checklist

- **Test Pyramid:** Fast isolated **unit tests**, **integration tests** (DB/containers), and thin end-to-end smoke tests
- **`pytest` Core:** Test discovery (`test_*.py`), assertions, `pytest.raises(...)`, **`@pytest.mark.parametrize`**
- **Fixtures & Isolation:** `@pytest.fixture`, setup/teardown (`yield`), `tmp_path`, `monkeypatch`
- **Mocking External APIs:** `unittest.mock.patch` / `AsyncMock` / `respx` (mocking `httpx` & LLM calls)
- **Testing FastAPI:** `fastapi.testclient.TestClient` + `app.dependency_overrides`
- **Coverage:** Measuring gaps with `pytest --cov=src`

---

## 1. Parametrized Tests & Exception Assertions

Avoid copy-pasting five nearly identical test functions for edge cases—use `@pytest.mark.parametrize`:

```python
import pytest


def normalize_slug(raw: str) -> str:
    cleaned = raw.strip().lower().replace(" ", "-")
    if not cleaned:
        raise ValueError("Slug cannot be empty")
    return cleaned


@pytest.mark.parametrize(
    "raw_input, expected",
    [
        ("Acme Corp", "acme-corp"),
        ("  FinTech  ", "fintech"),
        ("ai-ops", "ai-ops"),
    ],
)
def test_normalize_slug_valid(raw_input: str, expected: str) -> None:
    assert normalize_slug(raw_input) == expected


def test_normalize_slug_rejects_blank() -> None:
    with pytest.raises(ValueError, match="cannot be empty"):
        normalize_slug("   ")
```

---

## 2. Fixtures, `tmp_path` & `monkeypatch`

`pytest` injects built-in fixtures cleanly by parameter name:
- **`tmp_path`:** Gives each test an isolated temporary `pathlib.Path` directory (auto-cleaned).
- **`monkeypatch`:** Temporarily overrides env vars (`monkeypatch.setenv`) or attributes for the duration of that test only.

```python
import json


def load_tenant_map(path) -> dict[str, str]:
    return json.loads(path.read_text(encoding="utf-8"))


def test_load_tenant_map(tmp_path, monkeypatch) -> None:
    monkeypatch.setenv("APP_ENV", "test")
    cfg_file = tmp_path / "tenants.json"
    cfg_file.write_text('{"t1": "Acme"}', encoding="utf-8")

    assert load_tenant_map(cfg_file) == {"t1": "Acme"}
```

---

## 3. Testing FastAPI Routes (`TestClient` + `dependency_overrides`)

Never hit production databases or live OpenAI/CRM endpoints in unit tests. Swap dependencies using `app.dependency_overrides` (and clean up in a fixture!):

```python
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


def get_llm_client():
    raise RuntimeError("Real LLM client would incur API cost!")


@app.get("/summarize")
def summarize(llm=Depends(get_llm_client)):
    return {"summary": llm.complete("hello")}


class FakeLLM:
    def complete(self, prompt: str) -> str:
        return f"stub:{prompt}"


def test_summarize_endpoint() -> None:
    app.dependency_overrides[get_llm_client] = lambda: FakeLLM()
    try:
        client = TestClient(app)
        resp = client.get("/summarize")
        assert resp.status_code == 200
        assert resp.json() == {"summary": "stub:hello"}
    finally:
        app.dependency_overrides.clear()
```

---

## 4. Mocking External Calls (`monkeypatch` / `unittest.mock`)

When code doesn't go through FastAPI `Depends`, patch at the boundary where your module calls the external SDK or HTTP client:

```python
from unittest.mock import MagicMock


def fetch_status(http_get) -> int:
    return http_get("https://api.vendor.internal/health").status_code


def test_fetch_status_mocked() -> None:
    fake_get = MagicMock()
    fake_get.return_value.status_code = 200
    assert fetch_status(fake_get) == 200
    fake_get.assert_called_once_with("https://api.vendor.internal/health")
```

```bash
# Run full suite quietly, stop on first failure, check coverage
pytest -q -x --cov=src --cov-report=term-missing
```

---

## Practice Questions

### Q1. A test mutates `os.environ["OPENAI_API_KEY"] = "test"` directly inside `test_a()`, causing `test_b()` to fail later in the same run. How do you prevent state leaks?
::: details Show Answer
Use `pytest`'s **`monkeypatch.setenv("OPENAI_API_KEY", "test")`** instead of mutating `os.environ` directly. `pytest` automatically restores the original environment variable as soon as `test_a()` finishes (even if it fails).
:::

### Q2. You mock an LLM call in every unit test and achieve 98% coverage, yet deployment fails in staging because of a `400` schema mismatch on the real Postgres table. Why?
::: details Show Answer
Mocks only test your **assumptions** about external systems, not the real contract. Always pair fast mocked **unit tests** with a small set of **integration tests** running against real PostgreSQL (e.g., via Docker / Testcontainers) and Alembic migrations.
:::

---

**Next:** [1.6 Git & GitHub →](/roadmap/phase-01-foundations/06-git-and-github)
