# 7.4 Enterprise Integrations Playbook

## Why an FDE Needs This

Enterprise customers rarely run greenfield green-belt stacks—their workflows live inside **Slack, Microsoft Teams, Jira, Linear, Salesforce, legacy SAP/ERP APIs, PostgreSQL, and Azure Blob / S3 buckets**. Knowing the real-world API quirks, auth mechanisms, and architectural patterns of each system saves weeks during customer discovery and POC delivery.

---

## Core Topics Checklist

- **Communication:** **Slack** (Bolt / Events API / Block Kit buttons) & **Microsoft Teams** (Bot Framework / Adaptive Cards + Entra ID)
- **Project Management:** **Jira** (REST v3, JQL queries, Atlassian Document Format) & **Linear** (GraphQL API, Cursor pagination, Webhooks)
- **CRM & ERP Systems:** **Salesforce** (SOQL, Bulk API 2.0, OAuth Connected Apps) & **ERP / SAP** (OData / SOAP XML / strict maintenance windows)
- **Data & Storage:** PostgreSQL (read-only replicas / RLS) & **Azure Blob Storage / S3** (**short-lived SAS / Presigned URLs** instead of proxying 50 MB PDFs through FastAPI!)

---

## 1. Enterprise Systems Integration Matrix

| Category | System | Protocol / Auth | Classic FDE Integration Gotcha |
| :--- | :--- | :--- | :--- |
| **Chat / HITL UI** | **Slack** | REST + Events API (HMAC) / Bot Token (`xoxb-...`) | Interactive button clicks expect an **HTTP `200` ack within `3 seconds`**, so run LLM/agent work asynchronously! |
| **Chat / HITL UI** | **Microsoft Teams** | Bot Framework + Entra ID OAuth + **Adaptive Cards** | Requires public/tunneled HTTPS webhook endpoint & strict tenant App ID manifest permissions |
| **Ticketing** | **Jira Cloud / DC** | REST (`/rest/api/3/search/jql`) + OAuth/API Token | Jira stores rich descriptions in nested **ADF (Atlassian Document Format JSON)**—convert ADF -> Markdown cleanly for RAG! |
| **Ticketing** | **Linear** | GraphQL API + Webhook HMAC | Watch **GraphQL complexity rate limits** (limit nested edge depth in queries) |
| **CRM** | **Salesforce** | REST + **SOQL** + OAuth 2.0 | Standard REST limits daily API calls across the whole company org—use **Bulk API 2.0** or incremental `SystemModstamp` filters for syncs! |
| **ERP / Legacy** | **SAP / Oracle ERP** | OData REST, RFC, or legacy **SOAP/XML** | Fragile throughput & strict firewalls—wrap behind an **Adapter + Read-Cache + Queue** so AI retries don't overwhelm the ERP! |
| **Object Store** | **Azure Blob / S3** | Managed Identity + **Short-lived SAS / Presigned URLs** | Never stream giant 50 MB PDFs *through* your FastAPI memory to browsers—issue a 5-minute read-only SAS URL! |

---

## 2. Wrapping Legacy / ERP APIs Safely (Anti-Corruption Adapter)

Never leak cryptic SAP field names (`VBELN`, `KUNNR`, `WERKS`) into LLM prompts or PostgreSQL tables. Build an **Adapter** (`Anti-Corruption Layer`) that validates and translates vendor formats into your clean internal Pydantic domain models:

```python
from pydantic import BaseModel


class CleanOrder(BaseModel):
    order_id: str
    customer_id: str
    plant_code: str
    currency: str


def map_sap_order(raw_sap: dict) -> CleanOrder:
    """Translate legacy ERP field codes into readable domain fields once at the boundary."""
    return CleanOrder(
        order_id=str(raw_sap["VBELN"]).strip(),
        customer_id=str(raw_sap["KUNNR"]).strip(),
        plant_code=str(raw_sap.get("WERKS", "UNKNOWN")),
        currency=str(raw_sap.get("WAERK", "USD")),
    )
```

---

## Practice Questions

### Q1. A Slack approval button triggers your LangGraph resume flow + calls GPT-4o (taking ~4.5 seconds) before returning HTTP `200` to Slack. Slack shows `"This app did not respond"` errors to managers! Why, and how do you fix it?
::: details Show Answer
Slack requires interactive webhook acknowledgments within **3 seconds**. Return **`200 OK`** immediately (updating the card to *"Processing approval..."*), push the resume job onto a background worker (`asyncio.create_task` for short tasks or **Redis / Azure Service Bus queue** for durability), and post the final outcome back via Slack's `response_url`.
:::

### Q2. Why use Salesforce's **Bulk API 2.0** (or incremental `SystemModstamp` queries) instead of fetching 200,000 Accounts one-by-one via single-record REST calls?
::: details Show Answer
Salesforce enforces strict **24-hour org-wide API request caps** shared across every company integration. Burning 200,000 individual REST calls in one sync can break the client's production CRM for everyone else! Bulk API / composite batching + incremental sync timestamps consume a tiny fraction of quota.
:::

---

**Next:** [7.5 Integration Engineering →](/roadmap/phase-07-mcp-and-enterprise-integrations/05-integration-engineering)
