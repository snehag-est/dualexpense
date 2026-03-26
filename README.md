# n8n-nodes-dualentry

A custom n8n community node that integrates with the **DualEntry Direct Expenses API** to create, retrieve, update, and delete expense records directly from your n8n workflows.

---

## 📦 Installation

### In n8n (recommended)
1. Go to **Settings → Community Nodes**
2. Click **Install a community node**
3. Enter: `n8n-nodes-dualentry`
4. Click Install

### Manual (self-hosted)
```bash
# Inside your n8n data directory
npm install n8n-nodes-dualentry
```

---

## 🔐 Credentials Setup

1. In n8n, go to **Credentials → New**
2. Search for **DualEntry API**
3. Fill in:

| Field | Description |
|---|---|
| **Base URL** | Your DualEntry instance URL (default: `https://app.dualentry.com`) |
| **Auth Method** | `API Key`, `Bearer Token`, or `Basic Auth` |
| **API Key / Token / Password** | Your DualEntry credential |

---

## ⚙️ Node: DualEntry Expense

### Operations

| Operation | Description | Required Fields |
|---|---|---|
| **Create Expense** | POST a new direct expense | Amount, Date |
| **Get Expense** | Fetch a single record | Expense ID |
| **Get Many Expenses** | List expenses with optional filters | — |
| **Update Expense** | PUT updated fields | Expense ID, Amount, Date |
| **Delete Expense** | Remove a record | Expense ID |

---

### Create / Update Fields

#### Core Fields
| Field | Type | Notes |
|---|---|---|
| Amount | Number | Total expense amount |
| Currency | String | ISO 4217 code e.g. `USD`, `INR` |
| Date | DateTime | ISO 8601 |
| Description | String | Memo / narration |
| Account / Category | String | Ledger account ID |
| Expense Category Code | String | e.g. `TRAVEL`, `MEALS` |
| Vendor / Payee Name | String | Vendor display name |
| Vendor ID | String | DualEntry vendor record ID |

#### Additional Fields (optional)
| Field | Type | Notes |
|---|---|---|
| Reference Number | String | Receipt / PO number |
| Tax Amount | Number | Tax portion of total |
| Tax Code | String | e.g. `GST18`, `VAT20` |
| Notes / Memo | String | Internal notes |
| Project / Cost Centre | String | Project ID |
| Payment Method | Options | `cash`, `bank_transfer`, `credit_card`, `cheque`, `other` |
| Attachment URL | String | Link to receipt scan |
| Custom Fields (JSON) | JSON | Any extra API fields |

---

### Get Many — Filter Options
| Filter | Type |
|---|---|
| Date From | DateTime |
| Date To | DateTime |
| Vendor ID | String |
| Account / Category ID | String |
| Limit | Number (default 50) |
| Page | Number (default 1) |

---

## 🔄 Example Workflow

```
[Webhook] → [Set] → [DualEntry Expense: Create] → [Slack: Notify]
```

The **Set** node maps incoming data to the expense fields:
- `amount` → Amount
- `currency` → Currency  
- `date` → Date
- `vendor` → Vendor / Payee Name

---

## 🛠 Local Development

```bash
git clone https://github.com/your-org/n8n-nodes-dualentry
cd n8n-nodes-dualentry
npm install
npm run build

# Link to your local n8n
npm link
cd ~/.n8n
npm link n8n-nodes-dualentry
```

---

## 📁 Project Structure

```
n8n-nodes-dualentry/
├── credentials/
│   └── DualEntryApi.credentials.ts   # Auth config (API Key / Bearer / Basic)
├── nodes/
│   └── DualEntryExpense/
│       ├── DualEntryExpense.node.ts  # Main node logic
│       └── dualentry.svg             # Node icon
├── index.ts                          # Package entry point
├── package.json
└── tsconfig.json
```

---

## 🗺 API Endpoint Mapping

| Operation | Method | Endpoint |
|---|---|---|
| Create | `POST` | `/api/v1/expenses` |
| Get | `GET` | `/api/v1/expenses/:id` |
| Get Many | `GET` | `/api/v1/expenses` |
| Update | `PUT` | `/api/v1/expenses/:id` |
| Delete | `DELETE` | `/api/v1/expenses/:id` |

> **Note:** Adjust the endpoints above to match your exact DualEntry API version and path structure.

---

## 📄 License

MIT