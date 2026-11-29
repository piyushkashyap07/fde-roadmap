# 3.1 Classical ML & Evaluation

## Why an FDE Needs This

One of the fastest ways to fail an FDE system-design interview—or burn a client's budget—is proposing a slow, expensive LLM for a problem that **tabular Classical ML** solves in 5 milliseconds with 99% reliability (fraud scoring, churn prediction, demand forecasting, structured routing).

---

## Core Topics Checklist

- **Core Paradigms:** Supervised vs. unsupervised learning; train / validation / test splits; data leakage; overfitting vs. underfitting
- **Essential Algorithms:**
  - **Linear Regression** (continuous predictions, MSE/RMSE/MAE)
  - **Logistic Regression** (binary classification baseline, probability calibration)
  - **Decision Trees & XGBoost** (gold standard for structured/tabular enterprise data)
- **Evaluation Metrics:** Confusion Matrix, **Precision**, **Recall**, **F1-score**, **ROC-AUC**, PR-AUC (for imbalanced data)
- **Decision Framework:** Rules vs. Classical ML vs. LLM

---

## Decision Matrix: Rules vs. Classical ML vs. LLM

```mermaid
flowchart TD
    P["Enterprise Problem"] --> Det{"Fully deterministic\nexact rules?"}
    Det -- Yes --> Rules["Deterministic Code / SQL\n(Fastest, $0 inference)"]
    Det -- No --> Tab{"Structured tabular rows\nwith labeled history?"}
    Tab -- Yes --> ML["Classical ML\n(Logistic Regression / XGBoost)"]
    Tab -- No --> LLM["LLM / RAG / Agent\n(Unstructured text, reasoning, synthesis)"]
```

---

## Evaluation Metrics That Actually Matter

| Metric | Formula / Meaning | When FDEs Prioritize It |
| :--- | :--- | :--- |
| **Precision** | `TP / (TP + FP)` — Of predicted positives, how many were right? | **False alarms are costly** (blocking legitimate payments, auto-closing valid tickets) |
| **Recall** | `TP / (TP + FN)` — Of actual positives, how many did we catch? | **Missing a case is dangerous** (fraud detection, medical triage, security alerts) |
| **F1-Score** | Harmonic mean of Precision & Recall | Imbalanced classes where both FP and FN matter |
| **ROC-AUC** | Ranking quality across all probability thresholds | Comparing models before choosing a deployment threshold |

::: warning Accuracy Trap
If 99% of transactions are normal and 1% are fraud, a broken model that predicts **"not fraud" every time** gets **99% accuracy** and **0% recall**. Never use raw accuracy on imbalanced enterprise datasets!
:::

---

## Quick Python Baseline Pattern (`scikit-learn`)

```python
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

# Always stratify classification splits so class ratios match in train & test
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = LogisticRegression(max_iter=1000, class_weight="balanced")
model.fit(X_train, y_train)

probs = model.predict_proba(X_test)[:, 1]
preds = (probs >= 0.5).astype(int)

print(classification_report(y_test, preds))
print("ROC-AUC:", round(roc_auc_score(y_test, probs), 4))
```

---

## Practice Questions

### Q1. A fintech client wants an "AI system" using GPT-4o to predict whether a credit-card transaction is fraudulent from 40 numeric columns (amount, merchant category, velocity, country). What do you recommend as an FDE?
::: details Show Answer
**Do not use an LLM for the core scorer.** Numeric/tabular fraud scoring needs sub-50ms latency, deterministic cost, and calibrated probabilities over millions of rows—**XGBoost / LightGBM** (with Logistic Regression as an interpretable baseline) is vastly faster, cheaper, and more accurate here.

Where an LLM *can* help: summarizing flagged fraud alerts for human analysts *after* XGBoost scores them.
:::

### Q2. Your client complains your classifier's Precision is high (0.95) but Recall is low (0.40). How do you adjust without retraining first?
::: details Show Answer
Lower the **decision probability threshold** (e.g., from `0.50` down to `0.30` using the Precision-Recall curve). More items will be flagged as positive—raising **Recall** at the cost of some **Precision**—and let the client pick the exact operating point based on business cost.
:::

---

**Next:** [3.2 AI & LLM Basics →](/roadmap/phase-03-ml-and-llm-engineering/02-ai-and-llm-basics)
