# 1.6 Git & GitHub

## Why an FDE Needs This

On customer deployments you frequently maintain client-specific branches, review pull requests alongside client engineers, recover cleanly when an urgent hotfix breaks `main`, and keep credentials out of Git history permanently. Strong Git hygiene separates reliable engineers from people who force-push broken commits on Friday afternoon.

---

## Core Topics Checklist

- **Core Lifecycle:** `git init`, `status`, `diff`, `add -p`, `commit`, `log --oneline --graph`
- **`.gitignore`:** Blocking `.env`, `.venv/`, `__pycache__/`, `.vercel/`, local DB/model artifacts before the first commit
- **Branching & PR Workflow:** Feature branches (`git switch -c feat/...`), small atomic commits, clean Pull Requests
- **`merge` vs. `rebase`:** Keeping history clean on local feature branches vs. never rewriting shared `main`
- **Resolving Conflicts & Safe Recovery:** Conflict markers (`<<<<<<<` / `=======` / `>>>>>>>`), `git restore`, `git reset --soft`, `git revert`

---

## 1. Everyday Clean Workflow

```bash
# Always branch from an up-to-date main
git switch main
git pull origin main
git switch -c feat/oauth-retry

# Review exact changes before staging
git status -s
git diff

# Stage specific files (never blindly commit .env or debug artifacts!)
git add src/connectors/oauth.py tests/test_oauth.py
git commit -m "Add exponential backoff to OAuth token refresh"
git push -u origin feat/oauth-retry
```

---

## 2. Essential `.gitignore` for Python AI Repos

```gitignore
# Environments & secrets (CRITICAL)
.env
.env.*
!.env.example
.venv/
venv/

# Python caches & test coverage
__pycache__/
*.pyc
.pytest_cache/
.ruff_cache/
.coverage

# OS & editor files
.DS_Store
Thumbs.db
```

::: warning Committing `.env` Once Leaks It Forever
Deleting `.env` in a *later* commit leaves the API key inside Git history (`git log -p`)! If a secret is ever committed, **revoke and rotate the key immediately** before cleaning history.
:::

---

## 3. `merge` vs. `rebase` (And the Golden Rule)

```mermaid
flowchart LR
    M["main: A --- B --- C"] --> F1["feat (merge): preserves branch + merge commit"]
    M --> F2["feat (rebase): replays commits cleanly on top of C"]
```

- **Use `git rebase origin/main`** on your **own unshared feature branch** before opening a PR so conflicts are resolved locally and history stays linear.
- **Never rebase shared branches (`main`, `release/*`)** that teammates have already pulled—use **`git revert <sha>`** to undo a bad pushed commit safely without rewriting shared history!

---

## 4. Resolving Conflicts & Undoing Mistakes Safely

| Situation | Safe Command | What It Does |
| :--- | :--- | :--- |
| Discard unstaged edits in `app.py` | `git restore app.py` | Reverts working file back to last commit |
| Unstage file without losing edits | `git restore --staged .env` | Removes file from staging area |
| Fix last commit message or add forgotten file (local only) | `git reset --soft HEAD~1` | Undoes commit while keeping staged changes |
| Undo a commit **already pushed to `main`** | `git revert <commit-sha>` | Creates a new inverse commit safely |
| Temporarily shelve WIP before switching branch | `git stash push -m "wip"` / `git stash pop` | Saves & restores dirty workspace edits |

### Resolving Merge Conflicts

When `git merge` or `git rebase` pauses on a conflict:
1. Open the file and find `<<<<<<<`, `=======`, `>>>>>>>` markers.
2. Keep the exact intended code and **delete all marker lines**.
3. Run tests (`pytest`), then `git add <file>` and `git commit` (or `git rebase --continue`).

---

## Practice Questions

### Q1. You just pushed a commit to `main` that accidentally broke production. Should you fix it with `git reset --hard HEAD~1 && git push --force` or `git revert <sha> && git push`?
::: details Show Answer
Always use **`git revert <sha> && git push`**. Force-pushing to `main` rewrites shared commit history and breaks every teammate's and CI/CD runner's local clone. `git revert` appends a safe inverse commit while preserving audit history.
:::

### Q2. Why run `git add -p` (or explicit paths) instead of `git add .`?
::: details Show Answer
Reviewing hunks with `git add -p` (or adding explicit paths) stops accidental commits of leftover `print()` debug lines, `.env` secrets, or unrelated WIP edits—resulting in smaller, cleaner Pull Requests.
:::

---

**Next:** [1.7 Linux & Command Line →](/roadmap/phase-01-foundations/07-linux-and-command-line)
