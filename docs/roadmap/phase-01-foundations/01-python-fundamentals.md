# 1.1 Python Fundamentals

## Why an FDE Needs This

As a Forward Deployed Engineer, you constantly write glue scripts, data ingestion pipelines, API adapters, and rapid POCs under tight client timelines. Clean mastery of core Python—variables, strings, lists/2D matrices, dicts/sets, loops, functions, comprehensions, file I/O, exception handling, and isolated virtual environments—prevents brittle prototypes from breaking in front of customers.

---

## Core Topics Checklist

- **Basics & Operators:** Variables, dynamic typing, typecasting (`int()`, `float()`, `str()`, `bool()`), arithmetic/comparison/logical operators, `==` vs. `is`, `in`
- **Strings & Slicing:** Indexing, negative indices, `[start:stop:step]`, immutability, `.strip()`, `.split()`, `.join()`, f-strings
- **Collections:** `list` (1D & 2D matrices/grids), `tuple`, `set`, `dict` (`.get()`, `.items()`, `.setdefault()`, `Counter`, `defaultdict`)
- **Control Flow & Loops:** `if/elif/else`, `while`, `for` + `range()`, `break`, `continue`, `pass`, `for...else`
- **Functions & Functional Tools:** Positional/keyword args, defaults, `*args`, `**kwargs`, LEGB scope, `lambda`, `enumerate()`, `zip()`, `map()`, `filter()`
- **Comprehensions:** List, dict, and set comprehensions
- **File I/O & Exceptions:** `.txt`, `.csv`, `.json` with `with open(...)`, `try / except / else / finally`, raising custom exceptions
- **Environments:** `venv`, `requirements.txt`, `pip` / `uv`

---

## 1. Variables, Typecasting & `==` vs. `is`

Python variables are labels pointing to objects in memory. Always be explicit when parsing external inputs (`str` from env vars, CLI args, or CSVs):

```python
raw_port = "8000"
port = int(raw_port)        # 8000 (ValueError if non-numeric)
threshold = float("0.85")   # 0.85
enabled = "true".lower() == "true"

# == checks VALUE equality; `is` checks OBJECT IDENTITY (memory address)
a = [1, 2]
b = [1, 2]
print(a == b)       # True  (same contents)
print(a is b)       # False (two distinct list objects)
print(a is not None)  # True — ALWAYS use `is None` / `is not None`
```

---

## 2. Strings & Slicing (`[start:stop:step]`)

Strings in Python are **immutable**. Slicing works identically on `str`, `list`, and `tuple` (`stop` is exclusive):

```python
text = "  FDE-Pipeline-v2  "
clean = text.strip().lower()          # "fde-pipeline-v2"
parts = clean.split("-")              # ["fde", "pipeline", "v2"]
joined = "_".join(parts)              # "fde_pipeline_v2"

# Slicing: seq[start:stop:step]
s = "abcdef"
print(s[1:4])    # "bcd"
print(s[-2:])    # "ef" (last 2 chars)
print(s[::-1])   # "fedcba" (reverse string or list)
```

---

## 3. Core Collections & 2D Lists

| Structure | Ordered? | Mutable? | Duplicate Values? | Best FDE Use Case |
| :--- | :---: | :---: | :---: | :--- |
| `list` | Yes | Yes | Yes | Ordered batch records, API response items, 2D grids |
| `tuple` | Yes | No | Yes | Fixed config coordinates, safe dict keys |
| `set` | No | Yes | No | Deduplicating IDs, `O(1)` membership checks |
| `dict` | Insertion | Yes | Keys unique | JSON payloads, fast lookup maps, frequency counts |

### 2D Lists (Grids & Tabular Rows) & Trap to Avoid

```python
# Safe way to build a 3x4 zero matrix (independent row lists)
rows, cols = 3, 4
grid = [[0] * cols for _ in range(rows)]
grid[0][1] = 9  # Only row 0 changes!

# BUG TO AVOID: `[[0] * cols] * rows` creates 3 references to the SAME inner list
```

### Safe Dict Patterns (`get`, `Counter`, `defaultdict`)

```python
from collections import Counter, defaultdict

events = [
    {"tenant": "acme", "status": "ok"},
    {"tenant": "acme", "status": "error"},
    {"tenant": "globex", "status": "ok"},
]

# Safe lookup with fallback
first_region = events[0].get("region", "us-east")

# Count occurrences cleanly
status_counts = Counter(e["status"] for e in events)  # Counter({'ok': 2, 'error': 1})

# Group records by key without KeyError checks
by_tenant: dict[str, list[str]] = defaultdict(list)
for e in events:
    by_tenant[e["tenant"]].append(e["status"])
```

---

## 4. Loops, `break/continue/pass` & `for...else`

- `break` exits the nearest enclosing loop immediately.
- `continue` skips to the next iteration.
- `pass` is a no-op placeholder where syntax requires a body.
- `for...else` runs the `else` block **only if the loop finished normally without hitting `break`** (great for retry/search loops):

```python
endpoints = ["https://primary.internal", "https://backup.internal"]
for url in endpoints:
    if url.endswith("backup.internal"):
        print(f"Connected to {url}")
        break
else:
    raise RuntimeError("All endpoints unreachable")
```

---

## 5. Functions, `*args` / `**kwargs`, Scope & `enumerate` / `zip`

```python
def log_event(service: str, *tags: str, **metadata: object) -> dict:
    """Collect variable positional tags and keyword metadata."""
    return {"service": service, "tags": tags, "meta": metadata}


# Useful built-in iteration helpers (prefer over range(len(...)))
models = ["gpt-4o", "claude-sonnet"]
latencies = [420, 380]

for idx, (model, ms) in enumerate(zip(models, latencies), start=1):
    print(f"{idx}. {model}: {ms}ms")
```

- **Comprehensions vs. `map`/`filter`:** Prefer readable list/dict/set comprehensions over `map()`/`filter()` + `lambda` in Python codebases:

```python
records = [
    {"id": "doc_1", "status": "indexed", "tokens": 420},
    {"id": "doc_2", "status": "failed", "tokens": 0},
    {"id": "doc_3", "status": "indexed", "tokens": 810},
]

indexed_tokens = {
    r["id"]: r.get("tokens", 0)
    for r in records
    if r.get("status") == "indexed"
}
# {'doc_1': 420, 'doc_3': 810}
```

- **Avoid `global` state:** Pass state as parameters or encapsulate it in a class/config object rather than mutating module-level variables with `global`.

---

## 6. File I/O & Full Exception Flow (`try / except / else / finally`)

Always use `with open(...)` so file descriptors close even when parsing fails, and understand the four exception clauses:
- `try`: code that may fail
- `except`: handles specific exceptions (never use bare `except:`)
- `else`: runs **only if `try` succeeded** without raising
- `finally`: **always runs** (cleanup locks/connections)

```python
import csv
import json
from pathlib import Path


class ConfigLoadError(Exception):
    """Raised when a client integration config cannot be parsed."""


def load_json_config(path: str) -> dict:
    file_path = Path(path)
    if not file_path.exists():
        raise ConfigLoadError(f"Missing config file: {file_path}")
    try:
        f = file_path.open("r", encoding="utf-8")
    except OSError as exc:
        raise ConfigLoadError(f"Cannot open {file_path}: {exc}") from exc
    else:
        try:
            with f:
                return json.load(f)
        except json.JSONDecodeError as exc:
            raise ConfigLoadError(f"Invalid JSON in {file_path}: {exc}") from exc


def read_csv_rows(path: str) -> list[dict[str, str]]:
    with open(path, mode="r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))
```

---

## 7. Isolated Virtual Environments (`venv` & `uv`)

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
Use a **`set`**. Membership lookup (`x in collection`) is **`O(n)`** in a `list` (linear scan) vs. **`O(1)` average** in a `set` (hash table). On 100k requests or checks inside a loop, a `list` causes quadratic slowdowns.
:::

### Q3. What is printed by `grid = [[0] * 3] * 2; grid[0][0] = 5; print(grid)` and why?
::: details Show Answer
It prints `[[5, 0, 0], [5, 0, 0]]` because `[[0] * 3] * 2` duplicates the **same inner list reference** twice instead of creating two independent rows. Always initialize 2D lists with `[[0] * cols for _ in range(rows)]`.
:::

### Q4. Write a one-line comprehension that extracts unique lowercase domain names from `["Alice@Azure.com", "bob@azure.com", "bad-email"]` (ignoring malformed entries without `@`).
::: details Show Answer
```python
emails = ["Alice@Azure.com", "bob@azure.com", "bad-email"]
domains = {e.split("@", 1)[1].lower() for e in emails if "@" in e}
# {'azure.com'}
```
:::

---

**Next:** [1.2 Intermediate Python & OOP →](/roadmap/phase-01-foundations/02-intermediate-python)
