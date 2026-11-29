# 1.1 Python Fundamentals

## Why an FDE Needs This

As a Forward Deployed Engineer, you constantly write glue scripts, data ingestion pipelines, API adapters, and rapid POCs under tight client timelines. Clean mastery of Python data structures, comprehensions, file I/O (CSV/JSON), exception handling, and isolated environments prevents brittle prototypes from breaking in front of customers.

---

## Core Topics Checklist

- **Data types & collections:** `int`, `float`, `str`, `bool`, `list`, `tuple`, `set`, `dict`
- **Operators & control flow:** arithmetic/comparison/logical operators, `if/elif/else`, `for`/`while`
- **Functions:** positional & keyword args, defaults, `*args`, `**kwargs`, `lambda`
- **Comprehensions:** list, dict, and set comprehensions
- **Strings & File I/O:** `.txt`, `.csv`, `.json` with `with open(...)`
- **Exceptions & environments:** `try/except/finally`, custom exceptions, `venv` & `pip`/`uv`

---

## Key Patterns You Use Every Day

### 1. Choosing the Right Collection

| Structure | Ordered? | Mutable? | Duplicate Values? | Best FDE Use Case |
| :--- | :---: | :---: | :---: | :--- |
| `list` | Yes | Yes | Yes | Ordered batch records, API response items |
| `tuple` | Yes | No | Yes | Fixed config coordinates, safe dict keys |
| `set` | No | Yes | No | Deduplicating IDs, $O(1)$ membership checks |
| `dict` | Insertion | Yes | Keys unique | JSON payloads, fast lookup maps, frequency counts |

### 2. Comprehensions + Safe Dictionary Lookups

```python
records = [
    {"id": "doc_1", "status": "indexed", "tokens": 420},
    {"id": "doc_2", "status": "failed", "tokens": 0},
    {"id": "doc_3", "status": "indexed", "tokens": 810},
]

# Dict comprehension: map indexed document IDs to token counts
indexed_tokens = {
    r["id"]: r.get("tokens", 0)
    for r in records
    if r.get("status") == "indexed"
}
# {'doc_1': 420, 'doc_3': 810}
```

### 3. Safe File I/O & Custom Exceptions

Always use context managers (`with`) so file descriptors close even when parsing fails, and raise domain-specific exceptions rather than swallowing errors silently.

```python
import json
from pathlib import Path


class ConfigLoadError(Exception):
    """Raised when a client integration config cannot be parsed."""


def load_json_config(path: str) -> dict:
    file_path = Path(path)
    if not file_path.exists():
        raise ConfigLoadError(f"Missing config file: {file_path}")
    try:
        with file_path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as exc:
        raise ConfigLoadError(f"Invalid JSON in {file_path}: {exc}") from exc
```

### 4. Isolated Virtual Environments (`venv`)

Never install project packages globally on client VMs or your local machine:

```bash
python -m venv .venv
# Linux / macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

---

## Practice Questions

### Q1. Why is `def append_item(item, bucket=[])` a dangerous bug in Python?
::: details Show Answer
Default mutable arguments are evaluated **once** when the function is defined—not each time the function is called. Every call shares the exact same `list` object, leaking state across requests!

**Fix:**
```python
def append_item(item: str, bucket: list[str] | None = None) -> list[str]:
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket
```
:::

### Q2. Given 100,000 user IDs in `allowed_ids`, should you store them in a `list` or a `set` for `if user_id in allowed_ids`?
::: details Show Answer
Use a **`set`**. Membership lookup (`x in collection`) is **$O(n)$** in a `list` (linear scan) vs. **$O(1)$ average** in a `set` (hash table). On 100k requests or checks inside a loop, a `list` causes quadratic slowdowns.
:::

### Q3. Write a one-line comprehension that extracts unique lowercase domain names from a list of emails `["Alice@Azure.com", "bob@azure.com", "bad-email"]` (ignoring malformed entries without `@`).
::: details Show Answer
```python
emails = ["Alice@Azure.com", "bob@azure.com", "bad-email"]
domains = {e.split("@", 1)[1].lower() for e in emails if "@" in e}
# {'azure.com'}
```
:::
