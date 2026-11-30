# 9.5 Kubernetes Essentials

## Why an FDE Needs This

Larger enterprise clients run workloads on **AKS (Azure Kubernetes Service)**, **EKS**, or **GKE** behind strict corporate networking. Even if you use managed serverless containers (`Azure Container Apps`) for smaller deployments, knowing **Pods, Deployments, Services, Ingress, ConfigMaps, Secrets, Readiness Probes, and HPA** lets you debug production Kubernetes rollouts confidently.

---

## Core Topics Checklist

- **Core Workloads:** **Pod** (atomic runtime unit) -> **Deployment** (declarative replicas & zero-downtime rolling updates) -> **Service** (`ClusterIP` internal DNS vs. `LoadBalancer`) -> **Ingress** (L7 HTTPS routing)
- **Configuration:** **ConfigMaps** (non-secret URLs/settings) vs. **Secrets** (CSI Driver synced from Azure Key Vault!)
- **Probes That Prevent Broken Deploys:** **`readinessProbe`** (`GET /health` before receiving traffic) vs. **`livenessProbe`** (restart wedged processes)
- **Sizing & Scaling:** Resource `requests` vs. `limits` (avoiding `OOMKilled` exit `137`) + **HPA (Horizontal Pod Autoscaler)**

---

## 1. FastAPI Deployment + `/health` Readiness Manifest

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fde-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: fde-api
  template:
    metadata:
      labels:
        app: fde-api
    spec:
      containers:
        - name: api
          image: myregistry.azurecr.io/fde-api:7dc838e
          ports:
            - containerPort: 8000
          resources:
            requests:
              cpu: "250m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "1Gi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 15
            periodSeconds: 20
```

---

## 2. Everyday `kubectl` Debugging Commands

```bash
# 1. Inspect running pods and spot CrashLoopBackOff or OOMKilled
kubectl get pods -n fde-prod

# 2. See container events, probe failures, and exit reason (look for Exit Code 137 = OOMKilled!)
kubectl describe pod <pod-name> -n fde-prod

# 3. Stream live FastAPI stdout/stderr logs (add --previous for crashed container!)
kubectl logs -f <pod-name> -n fde-prod --previous
```

---

## Practice Questions

### Q1. A FastAPI + local embedding model container works fine locally on a 16 GB laptop, then enters `CrashLoopBackOff` with **Exit Code `137` (`OOMKilled`)** on Kubernetes. Why?
::: details Show Answer
Linux kernel cgroups killed the container (`SIGKILL`, exit code `128 + 9 = 137`) because loading the model + worker memory exceeded the Pod's **`resources.limits.memory`** (e.g., `512Mi`). Raise `memory` limits to fit model + request overhead, or switch to managed API embeddings instead of loading heavy weights inside every web replica.
:::

### Q2. What is the difference between a Kubernetes **`readinessProbe`** and **`livenessProbe`**?
::: details Show Answer
- **`readinessProbe`:** Controls **Service traffic routing**. While failing (e.g., loading ML model / warming DB pool), Kubernetes removes the Pod from the load balancer without killing it.
- **`livenessProbe`:** Controls **Container restarts**. If deadlocked permanently, Kubernetes kills and restarts the Pod. *(Warning: don't point `livenessProbe` at external Postgres/OpenAI health—or a temporary DB blip will cause Kubernetes to reboot every API pod simultaneously!)*
:::

---

**Next:** [9.6 Observability & Load Testing →](/roadmap/phase-09-cloud-devops-llmops/06-observability-and-reliability)
