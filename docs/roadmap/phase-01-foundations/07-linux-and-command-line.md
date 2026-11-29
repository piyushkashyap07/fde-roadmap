# 1.7 Linux & Command Line

## Why an FDE Needs This

When a Docker container crashes inside an Azure VM, a webhook returns `502 Bad Gateway`, or an ingestion job fills up `/tmp`, **you diagnose it in a Linux terminal**. Knowing how to navigate directories, fix SSH key permissions, inspect ports and processes, tail live logs, grep large outputs, and test DNS/TLS/HTTP from the command line makes you self-sufficient on any customer environment.

---

## Core Topics Checklist

- **Filesystem & Permissions:** Key directories (`/etc`, `/var/log`, `/tmp`), `ls -la`, `chmod` (`600` for SSH keys, `755` for scripts), `chown`
- **Processes & Ports:** `ps aux`, `top`/`htop`, `ss -tulpn` / `lsof -i :8000`, `kill -15` (graceful) vs. `kill -9` (force)
- **SSH & Remote Ops:** `ssh -i key.pem user@host`, strict `chmod 600` key rule, `scp`, `tmux`/`nohup`
- **Text Search & Pipes:** `grep`/`rg`, `find`, `head`/`tail -f`, `wc -l`, pipes (`|`), redirection (`>`, `2>&1`)
- **Env & Network Debugging:** `export`, `env`, `dig` / `nslookup`, `curl -i`, `openssl s_client` (HTTP/HTTPS & DNS checks)

---

## 1. Filesystem Navigation & Permissions (`chmod`)

| Path | What Lives Here | FDE Scenario |
| :--- | :--- | :--- |
| `/etc/` | System & reverse-proxy configs (`/etc/nginx/`) | Inspecting Nginx/TLS proxy rules |
| `/var/log/` | System, Nginx, and service logs | Checking crash logs (`tail -f`) |
| `/tmp/` | Temporary scratch storage | Checking disk space (`df -h`) when PDF/OCR jobs fail |

Linux permission digits (`r=4, w=2, x=1`) for **Owner / Group / Others**:
- **`chmod 600 ~/.ssh/id_ed25519`** — Read/write for owner only (`SSH` refuses private keys if group/world-readable!).
- **`chmod +x deploy.sh`** (or `755`) — Makes a script executable.

---

## 2. Finding Processes & Checking Open Ports

When Uvicorn refuses to start with `Address already in use` on port `8000`:

```bash
# Find which PID is listening on port 8000
ss -tulpn | grep 8000
# or on macOS / systems with lsof:
lsof -i :8000

# Inspect Python processes
ps aux | grep uvicorn

# Terminate gracefully (allows FastAPI lifespan cleanup), then force only if hung
kill -15 <PID>
kill -9 <PID>
```

---

## 3. Searching Logs & Piping Commands

Combine small commands with `|` (pipe stdout to next command's stdin) and `2>&1` (capture stderr alongside stdout):

```bash
# Follow live API logs and filter only 5xx / ERROR lines
tail -f /var/log/fde-api.log | grep -E "ERROR| 50[0-9] "

# Search Python source recursively for hardcoded timeouts
grep -rn "timeout=" src/

# Find all .log files modified in the last 24 hours > 10MB
find /var/log -name "*.log" -mtime -1 -size +10M

# Redirect both stdout and stderr to a log file
python ingest.py > run.log 2>&1
```

---

## 4. Environment Variables, SSH & Network / HTTP / TLS Debugging

```bash
# Export env vars for the current shell session
export APP_ENV="prod"
env | grep APP_

# Connect to a cloud Linux VM via SSH
chmod 600 ~/.ssh/client_vm.pem
ssh -i ~/.ssh/client_vm.pem ubuntu@34.226.152.222

# Copy local config or artifact securely
scp -i ~/.ssh/client_vm.pem .env.prod ubuntu@34.226.152.222:/app/.env

# Debug DNS -> TLS handshake -> HTTP headers step by step
dig +short api.example.com
curl -vkI https://api.example.com/health
```

- `curl -i`: show HTTP response headers + body
- `curl -v`: show DNS resolution, TLS certificate verification, request headers, and response headers
- `df -h` / `free -h`: check **disk** and **RAM** usage first whenever containers crash unexpectedly (`OOMKilled` or `No space left on device`)!

---

## Practice Questions

### Q1. You run `ssh -i ~/.ssh/vm.pem ubuntu@10.0.1.5` and SSH aborts with `WARNING: UNPROTECTED PRIVATE KEY FILE! Permissions 0644 are too open.` How do you fix it?
::: details Show Answer
SSH rejects private keys readable by group/others. Lock down permissions to owner read/write only:
```bash
chmod 600 ~/.ssh/vm.pem
```
:::

### Q2. A background FastAPI server suddenly stops responding and returns `502 Bad Gateway` through Nginx. What 3 Linux commands do you run first on the server?
::: details Show Answer
1. **`ps aux | grep uvicorn` / `ss -tulpn | grep 8000`** — check whether the FastAPI process is still running and listening on the expected port.
2. **`curl -i http://127.0.0.1:8000/health`** — bypass Nginx to confirm whether the app itself or the reverse proxy failed.
3. **`tail -n 100 /var/log/...` + `df -h` / `free -h`** — inspect traceback logs and rule out out-of-memory kills or full disks.
:::

---

**Next:** [Phase 1 Overview & Project →](/roadmap/phase-01-foundations/) | [Phase 2 — Backend & Databases →](/roadmap/phase-02-backend-apis-databases/)
