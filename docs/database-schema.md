# Database Schema

Pennywise uses **MongoDB** with **Mongoose** schemas defined in `server/src/models/`.

## Entity Relationship Diagram

```mermaid
erDiagram
  USERS ||--o{ TRANSACTIONS : owns
  USERS ||--o{ BUDGETS : defines
  USERS ||--o{ RECURRING_TRANSACTIONS : schedules

  USERS {
    ObjectId _id PK
    string name
    string email UK
    string passwordHash
    boolean monthlyReportEnabled
    date createdAt
    date updatedAt
  }

  TRANSACTIONS {
    ObjectId _id PK
    ObjectId userId FK
    string type
    number amountInMinorUnits
    string category
    string note
    date date
    date createdAt
    date updatedAt
  }

  BUDGETS {
    ObjectId _id PK
    ObjectId userId FK
    string category
    number amountInMinorUnits
    date periodStart
    date periodEnd
    date createdAt
    date updatedAt
  }

  RECURRING_TRANSACTIONS {
    ObjectId _id PK
    ObjectId userId FK
    string type
    number amountInMinorUnits
    string category
    string note
    string frequency
    date nextRun
    boolean active
    date createdAt
    date updatedAt
  }

  CONTACT_SUBMISSIONS {
    ObjectId _id PK
    string name
    string email
    string subject
    string message
    string status
    string emailStatus
    date emailSentAt
    string emailError
    date createdAt
    date updatedAt
  }
```

## Collections

### 1. `users` (`User`)

Source: `server/src/models/User.ts`

| Field | Type | Constraints / Defaults | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated PK | MongoDB document ID |
| `name` | `String` | `required`, `trim`, `maxlength: 50` | User display name (API validates min length 2) |
| `email` | `String` | `required`, `unique`, `lowercase`, `trim`, `index` | Unique login identifier |
| `passwordHash` | `String` | `required`, `select: false` | bcrypt hash (12 salt rounds); omitted from default queries |
| `monthlyReportEnabled` | `Boolean` | `default: true` | Monthly email summary opt-in flag |
| `createdAt` | `Date` | Auto (`timestamps: true`) | Account creation timestamp |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | Last update timestamp |

### 2. `transactions` (`Transaction`)

Source: `server/src/models/Transaction.ts`

| Field | Type | Constraints / Defaults | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated PK | MongoDB document ID |
| `userId` | `ObjectId` | `ref: 'User'`, `required`, `index` | Owner user ID (all queries filter by this field) |
| `type` | `String` | `required`, `enum: ['income', 'expense']` | Transaction direction |
| `amountInMinorUnits` | `Number` | `required`, `min: 1` | Integer cents to prevent floating-point rounding drift |
| `category` | `String` | `required`, `enum: categories` | Must match `type` (enforced by API validation) |
| `note` | `String` | `trim`, `maxlength: 250`, `default: ''` | Optional description |
| `date` | `Date` | `required`, `index` | Transaction timestamp (UTC) |
| `createdAt` | `Date` | Auto (`timestamps: true`) | Creation timestamp |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | Update timestamp |

**Allowed Categories:**
- Income: `Salary`, `Freelance`, `Investment`, `Other Income`
- Expense: `Housing`, `Food`, `Transport`, `Utilities`, `Health`, `Entertainment`, `Education`, `Shopping`, `Other Expense`

**Indexes:**
- `{ userId: 1 }`
- `{ date: 1 }`
- `{ userId: 1, date: -1 }` (fast paginated history queries per user)
- `{ userId: 1, category: 1 }` (fast category breakdowns and filtering)

### 3. `budgets` (`Budget`)

Source: `server/src/models/Budget.ts`

| Field | Type | Constraints / Defaults | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated PK | MongoDB document ID |
| `userId` | `ObjectId` | `ref: 'User'`, `required`, `index` | Owner user ID |
| `category` | `String` | `required`, `enum: expenseCategories` | One of the 9 expense categories |
| `amountInMinorUnits` | `Number` | `required`, `min: 1` | Monthly budget limit in cents |
| `periodStart` | `Date` | `required` | UTC start of month (`YYYY-MM-01T00:00:00.000Z`) |
| `periodEnd` | `Date` | `required` | Exclusive UTC start of next month |
| `createdAt` | `Date` | Auto (`timestamps: true`) | Creation timestamp |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | Update timestamp |

**Indexes:**
- `{ userId: 1 }`
- `{ userId: 1, category: 1, periodStart: 1 }` (`unique: true` — one budget per category per month per user)

### 4. `recurringtransactions` (`RecurringTransaction`)

Source: `server/src/models/RecurringTransaction.ts`

| Field | Type | Constraints / Defaults | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated PK | MongoDB document ID |
| `userId` | `ObjectId` | `ref: 'User'`, `required`, `index` | Owner user ID |
| `type` | `String` | `required`, `enum: ['income', 'expense']` | Generated transaction type |
| `amountInMinorUnits` | `Number` | `required`, `min: 1` | Amount in cents |
| `category` | `String` | `required`, `enum: categories` | Must match `type` |
| `note` | `String` | `trim`, `maxlength: 250`, `default: ''` | Copied onto generated transactions |
| `frequency` | `String` | `required`, `enum: ['daily', 'weekly', 'monthly']` | Schedule cadence |
| `nextRun` | `Date` | `required`, `index` | Next UTC execution date |
| `active` | `Boolean` | `default: true`, `index` | Whether schedule is enabled |
| `createdAt` | `Date` | Auto (`timestamps: true`) | Creation timestamp |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | Update timestamp |

**Indexes:**
- `{ userId: 1 }`
- `{ nextRun: 1 }`
- `{ active: 1 }`
- `{ active: 1, nextRun: 1 }` (efficient daily cron lookups for due rules)

### 5. `contactsubmissions` (`ContactSubmission`)

Source: `server/src/models/ContactSubmission.ts`

| Field | Type | Constraints / Defaults | Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto-generated PK | MongoDB document ID |
| `name` | `String` | `required`, `trim`, `maxlength: 50` | Sender name |
| `email` | `String` | `required`, `trim`, `lowercase`, `maxlength: 254` | Sender email |
| `subject` | `String` | `required`, `trim`, `maxlength: 120` | Message subject |
| `message` | `String` | `required`, `trim`, `maxlength: 2000` | Message body |
| `status` | `String` | `enum: ['new', 'reviewed', 'closed']`, `default: 'new'`, `index` | Support workflow status |
| `emailStatus` | `String` | `enum: ['pending', 'sent', 'failed']`, `default: 'pending'`, `index` | SMTP delivery status |
| `emailSentAt` | `Date` | Optional | Timestamp when email succeeded |
| `emailError` | `String` | `maxlength: 500`, optional | Recorded error message on SMTP failure |
| `createdAt` | `Date` | Auto (`timestamps: true`) | Submission timestamp |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | Update timestamp |

**Indexes:**
- `{ status: 1 }`
- `{ emailStatus: 1 }`
- `{ createdAt: -1 }`
