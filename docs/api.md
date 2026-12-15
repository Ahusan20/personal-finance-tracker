# API Documentation

## Base URLs

| Environment | Base URL |
|---|---|
| Production (via frontend proxy, recommended) | `https://personal-finance-tracker-psi-azure.vercel.app/api` |
| Production (direct backend) | `https://personal-finance-api-tau.vercel.app/api` |
| Local development | `http://localhost:5000/api` |

## Authentication & Security

- **Session cookie (`token`):** `POST /auth/register` and `POST /auth/login` issue a signed JWT inside an `HttpOnly` cookie named `token`. All protected endpoints read `req.cookies.token` (`withCredentials: true` on the client).
- **Cron secret:** Scheduled endpoints require `Authorization: Bearer <CRON_SECRET>`.
- **Rate limits:**
  - `/api/auth/*`: 100 requests per 15 minutes
  - `/api/contact`: 20 requests per 1 hour
- **Payload limit:** JSON bodies are capped at `20kb`.

## Error Format

All errors return a consistent JSON structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid.",
    "fields": {
      "amountInMinorUnits": "Number must be greater than 0"
    }
  }
}
```

| Code | HTTP Status | Description |
|---|---|---|
| `VALIDATION_ERROR` | `400` | Request body or query params failed Zod validation |
| `INVALID_ID` | `400` | Malformed MongoDB ObjectId in path parameter |
| `INVALID_JSON` | `400` | Malformed JSON request body |
| `UNAUTHORIZED` | `401` | Missing, invalid, or expired auth cookie / cron token |
| `INVALID_CREDENTIALS` | `401` | Wrong email or password |
| `NOT_FOUND` | `404` | Route or user-owned resource does not exist |
| `EMAIL_EXISTS` | `409` | Account with this email is already registered |
| `RATE_LIMITED` | `429` | Too many requests |
| `EMAIL_NOT_CONFIGURED` | `503` | SMTP credentials are not configured |
| `EMAIL_DELIVERY_FAILED` | `503` | Submission was saved but SMTP delivery failed |
| `CRON_NOT_CONFIGURED` | `503` | `CRON_SECRET` is not configured |
| `INTERNAL_ERROR` | `500` | Unexpected server error |

---

## Health

### `GET /health`
Returns service liveness.

- **Auth:** None
- **Response `200`:**
```json
{ "status": "ok" }
```

---

## Authentication

### `POST /auth/register`
Creates a new user account and sets the `token` cookie.

- **Auth:** None
- **Body:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "Password123!"
}
```
  - `name`: 2–50 chars
  - `email`: valid email (max 254 chars, stored lowercase)
  - `password`: 8–72 chars
- **Response `201`:**
```json
{
  "user": {
    "id": "675f...",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "monthlyReportEnabled": true
  }
}
```

### `POST /auth/login`
Authenticates an existing user and sets the `token` cookie.

- **Auth:** None
- **Body:**
```json
{
  "email": "alex@example.com",
  "password": "Password123!"
}
```
- **Response `200`:** Same `user` payload as `/auth/register`.

### `POST /auth/logout`
Clears the `token` cookie (succeeds even if the token has expired).

- **Auth:** None
- **Response `204`:** Empty body.

### `GET /auth/me`
Returns the currently authenticated user's profile.

- **Auth:** Cookie (`token`)
- **Response `200`:**
```json
{
  "user": {
    "id": "675f...",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "monthlyReportEnabled": true
  }
}
```

### `PATCH /auth/monthly-report`
Updates the user's monthly email report opt-in preference.

- **Auth:** Cookie (`token`)
- **Body:**
```json
{ "enabled": false }
```
- **Response `200`:** Updated `{ "user": { ... } }`.

---

## Transactions

All transaction amounts use **integer minor units (cents)** (for example, `$12.50` = `1250`).
Categories must match `type`:
- `income`: `Salary`, `Freelance`, `Investment`, `Other Income`
- `expense`: `Housing`, `Food`, `Transport`, `Utilities`, `Health`, `Entertainment`, `Education`, `Shopping`, `Other Expense`

### `GET /transactions`
Lists paginated transactions scoped to the authenticated user.

- **Auth:** Cookie (`token`)
- **Query Parameters:**
  - `from` (optional): `YYYY-MM-DD`
  - `to` (optional): `YYYY-MM-DD`
  - `category` (optional): valid category name
  - `type` (optional): `income` | `expense`
  - `sort` (optional, default `date_desc`): `date_desc` | `date_asc`
  - `page` (optional, default `1`): positive integer
  - `limit` (optional, default `20`, max `100`): positive integer
- **Response `200`:**
```json
{
  "items": [
    {
      "_id": "675f...",
      "userId": "675e...",
      "type": "expense",
      "amountInMinorUnits": 1250,
      "category": "Food",
      "note": "Groceries",
      "date": "2026-12-15T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

### `POST /transactions`
Creates a new transaction.

- **Auth:** Cookie (`token`)
- **Body:**
```json
{
  "type": "expense",
  "amountInMinorUnits": 2499,
  "category": "Food",
  "note": "Lunch with team",
  "date": "2026-12-15T12:00:00.000Z"
}
```
- **Response `201`:** `{ "transaction": { ... } }`

### `PATCH /transactions/:id`
Updates an existing transaction owned by the authenticated user.

- **Auth:** Cookie (`token`)
- **Body:** Same schema as `POST /transactions`.
- **Response `200`:** `{ "transaction": { ... } }`

### `DELETE /transactions/:id`
Deletes a transaction owned by the authenticated user.

- **Auth:** Cookie (`token`)
- **Response `204`:** Empty body.

### `GET /transactions/dashboard`
Returns aggregated totals, category expense breakdown, and monthly trends for charts.

- **Auth:** Cookie (`token`)
- **Query Parameters:** `from`, `to`, `category`, `type` (same validation as `/transactions`)
- **Response `200`:**
```json
{
  "income": 575000,
  "expenses": 229000,
  "balance": 346000,
  "categoryExpenses": [
    { "name": "Housing", "value": 145000 },
    { "name": "Food", "value": 38500 }
  ],
  "monthly": [
    { "month": "2026-12", "income": 575000, "expenses": 229000 }
  ]
}
```

### `GET /transactions/export.csv`
Downloads matching transactions (up to 1,000 rows) as a UTF-8 CSV file (`pennywise-transactions.csv`).

- **Auth:** Cookie (`token`)
- **Query Parameters:** `from`, `to`, `category`, `type`, `sort`
- **Response `200`:** `text/csv; charset=utf-8` attachment.

### `GET /transactions/export.pdf`
Downloads matching transactions (up to 1,000 rows) as a formatted PDF file (`pennywise-transactions.pdf`).

- **Auth:** Cookie (`token`)
- **Query Parameters:** `from`, `to`, `category`, `type`, `sort`
- **Response `200`:** `application/pdf` attachment.

---

## Budgets

### `GET /budgets/progress`
Lists monthly category budgets and real-time spending progress for a given month.

- **Auth:** Cookie (`token`)
- **Query Parameters:** `month` (**required**, format `YYYY-MM`)
- **Response `200`:**
```json
{
  "budgets": [
    {
      "id": "675f...",
      "category": "Food",
      "amountInMinorUnits": 50000,
      "spentInMinorUnits": 38500,
      "remainingInMinorUnits": 11500,
      "percentage": 77,
      "isOverBudget": false,
      "month": "2026-12"
    }
  ]
}
```

### `POST /budgets`
Creates or updates (upserts) a monthly budget for an expense category.

- **Auth:** Cookie (`token`)
- **Body:**
```json
{
  "category": "Food",
  "amountInMinorUnits": 50000,
  "month": "2026-12"
}
```
- **Response `201`:** `{ "budget": { ... } }`

### `PATCH /budgets/:id`
Updates an existing budget by ID.

- **Auth:** Cookie (`token`)
- **Body:** Same schema as `POST /budgets`.
- **Response `200`:** `{ "budget": { ... } }`

### `DELETE /budgets/:id`
Deletes a budget by ID.

- **Auth:** Cookie (`token`)
- **Response `204`:** Empty body.

---

## Recurring Transactions

### `GET /recurring`
Lists all recurring transaction rules for the authenticated user sorted by `nextRun`.

- **Auth:** Cookie (`token`)
- **Response `200`:** `{ "recurring": [ ... ] }`

### `POST /recurring`
Creates a new recurring transaction schedule.

- **Auth:** Cookie (`token`)
- **Body:**
```json
{
  "type": "expense",
  "amountInMinorUnits": 145000,
  "category": "Housing",
  "note": "Monthly rent",
  "frequency": "monthly",
  "nextRun": "2027-01-01T12:00:00.000Z"
}
```
- **Response `201`:** `{ "recurring": { ... } }`

### `DELETE /recurring/:id`
Deletes a recurring transaction rule.

- **Auth:** Cookie (`token`)
- **Response `204`:** Empty body.

### `GET /recurring/process` *(Cron)*
Processes all active due recurring rules and creates transactions. Triggered daily at `03:00 UTC` via Vercel Cron.

- **Auth:** `Authorization: Bearer <CRON_SECRET>`
- **Response `200`:** `{ "created": 3 }`

---

## Reports & Contact

### `GET /reports/monthly/send` *(Cron)*
Emails monthly spending summaries to opted-in users (`monthlyReportEnabled: true`). Triggered monthly on the 1st at `09:00 UTC` via Vercel Cron.

- **Auth:** `Authorization: Bearer <CRON_SECRET>`
- **Query Parameters:** `month` (optional `YYYY-MM`; defaults to previous UTC month)
- **Response `200`:** `{ "sent": 5 }`

### `POST /contact`
Stores a public support/feedback submission and emails `SUPPORT_EMAIL`. Includes a honeypot field (`website`, must be empty).

- **Auth:** None (rate-limited: 20/hour)
- **Body:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "subject": "Question about budgets",
  "message": "How do monthly budgets calculate spending progress?",
  "website": ""
}
```
- **Response `201`:**
```json
{ "message": "Your message has been sent. We will respond soon." }
```
