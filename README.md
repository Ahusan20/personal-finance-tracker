# Personal Finance Tracker

A responsive full-stack personal finance tracker (**Pennywise**) built with React, TypeScript, Express, MongoDB, and Tailwind CSS.

**Developer:** Ahusan Shajith S

**Live Demo:** [Frontend App](https://personal-finance-tracker-psi-azure.vercel.app) · [API Health](https://personal-finance-api-tau.vercel.app/api/health) · [Repository](https://github.com/Ahusan20/personal-finance-tracker)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Context API |
| Forms & Validation | React Hook Form, Zod |
| Charts & Icons | Recharts, Lucide React, React Hot Toast |
| Backend | Node.js, Express 5, TypeScript, Helmet, Express Rate Limit |
| Database | MongoDB, Mongoose |
| Authentication | JWT in HTTP-only cookies, bcrypt (12 rounds) |
| Exports & Email | PDFKit, Nodemailer |
| Testing & CI | Vitest, Supertest, React Testing Library, Oxlint, GitHub Actions |
| Deployment | Vercel (Frontend & Serverless API), MongoDB Atlas |

## Screenshots

### Dashboard & Charts
![Dashboard overview](docs/screenshots/dashboard.png)

### Transactions, Filters & History
![Transactions and filters](docs/screenshots/transactions.png)

### Monthly Budgets & Progress
![Monthly budgets](docs/screenshots/budgets.png)

### Mobile Responsive Layout & Account Menu
![Mobile dashboard](docs/screenshots/mobile-dashboard.png)

## Features

- Secure registration, login, logout, and protected routes
- Personalized dashboard greeting and reusable summary cards for income, expenses, and balance
- Income and expense transaction CRUD with category validation, notes, and dates
- Date-range, category, type, and sort filters across both Transactions and Dashboard charts, plus pagination
- Monthly category budgets with spending progress and over-budget alerts
- Interactive category expense pie chart and monthly trend bar chart
- Responsive mobile, tablet, and desktop layouts with accessible mobile account/logout controls
- Loading, empty, validation, error, confirmation, and toast states
- User-scoped database queries
- Public Contact Us page with validated, rate-limited submissions
- Filtered CSV and PDF transaction exports
- Monthly email reports with per-user opt-in
- Daily, weekly, and monthly recurring transactions
- Installable PWA with offline app shell caching
- Manual light/dark theme toggle with system-default fallback

## Architecture

```text
React + Tailwind
      |
      | Axios / JSON
      v
Express REST API
      |
      | Mongoose
      v
MongoDB
```

## Local setup

Requirements:

- Node.js 22 (matches CI) or Node.js 20+
- npm
- MongoDB 7 or Docker
- Docker (optional, for local MongoDB)

### 1. Start MongoDB

```powershell
docker compose up -d mongodb
```

Or use a MongoDB Atlas connection string.

### 2. Configure the backend

```powershell
Copy-Item server\.env.example server\.env
```

Set `MONGODB_URI` and replace `JWT_SECRET` with a long random value.

### 3. Install dependencies

```powershell
npm install --prefix server
npm install --prefix client
```

### 4. Start development servers

In separate terminals:

```powershell
npm run dev --prefix server
npm run dev --prefix client
```

The frontend runs at `http://localhost:5173` and proxies `/api` to the backend
at `http://localhost:5000`.

## Commands

```powershell
npm run build
npm test
npm run typecheck
npm run lint
```

## Reproducible verification

Run the complete CI-equivalent workflow locally:

```powershell
npm ci --prefix server
npm ci --prefix client
npm run lint --prefix client
npm run typecheck --prefix server
npm run typecheck --prefix client

# Start MongoDB 7 using Docker
docker compose up -d mongodb
$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017/personal_finance_test"
npm test --prefix server
npm test --prefix client
npm run build --prefix server
npm run build --prefix client
```

Expected local test result: the server suite validates real MongoDB-backed models and
services, and the client suite validates React behavior and UI state. The GitHub Actions
workflow performs this same sequence on Node.js 22 with MongoDB 7.

## Submission evidence

- [Project report](docs/project-report.md)
- [Submission evidence and reproducibility checklist](docs/submission-evidence.md)
- [Demo walkthrough script](docs/demo-script.md)
- [Database schema and ERD](docs/database-schema.md)
- [API documentation](docs/api.md)
- [Postman collection](docs/postman/personal-finance-tracker.postman_collection.json)
- [Project presentation](docs/presentation/Pennywise-Presentation.pptx)
- [Live frontend screenshot](docs/screenshots/live-login.png)
- [Recorded live login walkthrough](docs/video/pennywise-live-login.webm)
- [Complete feature tour (44 seconds)](docs/video/pennywise-feature-tour.webm)

## Environment variables

### Server

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime mode |
| `PORT` | Backend port |
| `MONGODB_URI` | MongoDB connection URI |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token lifetime |
| `CLIENT_ORIGIN` | Allowed frontend origin |
| `COOKIE_SECURE` | Set `true` for HTTPS production |
| `COOKIE_SAME_SITE` | `lax`, `strict`, or `none` |
| `SUPPORT_EMAIL` | Inbox and SMTP login for contact messages |
| `SUPPORT_EMAIL_PASS` | Gmail app password for SMTP |
| `SMTP_HOST` | SMTP host; defaults to `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port; defaults to `465` |
| `CRON_SECRET` | Bearer secret for recurring/report cron endpoints |

### Client

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL; `/api` for local proxy |

## Documentation & Deliverables

- [Database Schema & ERD](docs/database-schema.md)
- [Full API Documentation](docs/api.md)
- [Postman Collection](docs/postman/personal-finance-tracker.postman_collection.json) ([Production Env](docs/postman/production.postman_environment.json) · [Local Env](docs/postman/local.postman_environment.json))
- [Project Presentation (.pptx)](docs/presentation/Pennywise-Presentation.pptx) · [Interactive Web Slides](docs/presentation/index.html)
- [Demo Walkthrough Script](docs/demo-script.md)

## API

See [docs/api.md](docs/api.md) for full request/response schemas, validation rules, error codes, and Postman examples.

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me

POST   /api/contact

GET    /api/transactions/export.csv
GET    /api/transactions/export.pdf

GET    /api/recurring
POST   /api/recurring
DELETE /api/recurring/:id

PATCH  /api/auth/monthly-report

GET    /api/budgets/progress?month=YYYY-MM
POST   /api/budgets
PATCH  /api/budgets/:id
DELETE /api/budgets/:id

GET    /api/transactions
POST   /api/transactions
PATCH  /api/transactions/:id
DELETE /api/transactions/:id
GET    /api/transactions/dashboard
GET    /api/health
```

Transaction filters:

```text
?from=YYYY-MM-DD&to=YYYY-MM-DD&category=Food&type=expense
&sort=date_desc&page=1&limit=20
```

## Testing

- Backend: Vitest + Supertest
- Frontend: Vitest + React Testing Library
- Tests cover registration/authentication, protected routes, transaction creation,
  transaction listing, form conversion to integer minor units, real MongoDB
  budget calculations, dashboard totals, cross-user isolation, and contact
  submission persistence.

GitHub Actions runs lint, type checks, tests, and production builds on every push
and pull request. The test job uses a MongoDB 7 service container for real
database-backed service tests.

## Deployment

Production URLs:

- Frontend: https://personal-finance-tracker-psi-azure.vercel.app
- Backend: https://personal-finance-api-tau.vercel.app
- Repository: https://github.com/Ahusan20/personal-finance-tracker

### Database

Create a free MongoDB Atlas cluster and database user. Add the backend host to
the Atlas network-access allowlist.

### Backend on Vercel

- Root directory: `server`
- Vercel detects `api/index.ts` as the serverless Express entry point.
- Set the server environment variables in the Vercel project.
- Set `COOKIE_SECURE=true`.
- Set `COOKIE_SAME_SITE=none` for cross-domain frontend/backend cookies.
- Health check: `/api/health`

### Frontend on Vercel

- Root directory: `client`
- Build: `npm run build`
- Output: `dist`
- Set `VITE_API_URL` to `/api` (recommended — `client/vercel.json` proxies `/api/*` to the backend so HTTP-only auth cookies stay same-origin) or to the deployed backend URL ending in `/api`.

For direct cross-site frontend/backend deployments, set `COOKIE_SAME_SITE=none`,
`COOKIE_SECURE=true`, and configure `CLIENT_ORIGIN` to the exact frontend URL.

## Money handling

Amounts are stored as integer minor units (cents) in MongoDB. This prevents
floating-point rounding errors. UI values are converted to cents before API
submission and formatted for display.

## Security

- Passwords use bcrypt with 12 rounds.
- JWT is stored in an HTTP-only cookie.
- Every transaction query is scoped by authenticated user ID.
- CORS, Helmet, request-size limits, and rate limiting are enabled.
- Secrets are read from environment variables and excluded by `.gitignore`.
- Contact submissions are stored in MongoDB and protected by validation,
  request-rate limiting, and a honeypot field.
- Successful submissions are emailed to `SUPPORT_EMAIL`. Use a Gmail app password,
  not the normal account password.
- Recurring transactions are processed daily by Vercel Cron.
- Monthly reports are sent on the first day of each month by Vercel Cron.

## Bonus backlog

Receipt OCR, multi-currency support, and savings goals remain optional
post-MVP ideas.
