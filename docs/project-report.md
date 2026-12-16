# Pennywise: Personal Finance Tracker

## 1. Problem Statement

People commonly track spending across separate notes, spreadsheets, or banking
interfaces without a simple, private view of income, expenses, budgets, and trends.
Pennywise solves this by combining transaction management, financial summaries,
category budgets, and visual charts in one responsive web application.

## 2. Objectives

- Provide secure account registration and login.
- Record and organize income and expense transactions.
- Show totals and category/monthly trends.
- Support date, category, type, sorting, and pagination filters.
- Add monthly budget limits and over-budget warnings.
- Export filtered financial history and automate recurring entries.
- Deliver a responsive, installable, and professionally documented application.

## 3. Scope and Features

The implementation covers every core requirement in the project brief:
authentication, protected routes, transaction CRUD, dashboard summaries, pie and
bar charts, filtering, transaction history, responsive design, and logout. It also
implements CSV/PDF exports, monthly budgets, recurring transactions, monthly
reports, contact submissions, PWA support, and theme switching.

## 4. System Architecture

Pennywise is a three-tier full-stack application:

```text
React 19 / TypeScript / Tailwind
              |
      Axios + HTTP-only cookie
              |
Express 5 REST API / TypeScript
              |
MongoDB + Mongoose
```

The React client owns presentation and browser state. Express routes validate
requests and delegate business logic to service modules. Mongoose models enforce
database structure and indexes. Vercel hosts the client and serverless API, while
MongoDB Atlas stores production data.

## 5. Authentication and Security

- Passwords are hashed with bcrypt using 12 rounds.
- JWTs are delivered in HTTP-only, SameSite-configurable cookies.
- Protected endpoints verify authentication and return a consistent error shape.
- Every finance query is scoped by the authenticated user ID.
- Zod validates request bodies and query parameters.
- Helmet, CORS, payload limits, and rate limiting protect the API.
- Secrets are loaded from environment variables and excluded from Git.

## 6. Data and Money Handling

Financial amounts are stored as integer minor units, or cents, in MongoDB. The UI
converts displayed currency values to cents before submission and formats cents
for display. This prevents binary floating-point rounding drift during calculations.

MongoDB collections cover users, transactions, budgets, recurring schedules, and
contact submissions. Compound indexes support user-scoped histories, category
aggregation, budget lookup, and recurring cron processing.

## 7. Testing and Quality

The backend uses Vitest and Supertest for API and database-backed service tests.
The frontend uses Vitest and React Testing Library. GitHub Actions runs lint,
type-checking, tests, and production builds on every push and pull request.

CI uses MongoDB 7 in a service container so database behavior is tested against
a real database rather than mocked in-memory data. The tests cover authentication,
protected resources, user isolation, transaction updates/deletes, dashboard totals,
budgets, contact submissions, and recurring rules.

## 8. Deployment

- Frontend: Vercel
- Backend: Vercel Serverless Functions
- Database: MongoDB Atlas
- CI: GitHub Actions

Production environment values include database credentials, JWT secrets, frontend
origin, cookie settings, SMTP credentials, and the cron authorization secret.

## 9. Challenges and Solutions

### Floating-point money errors

Use integer minor units throughout persistence and API calculations, with
conversion at the UI boundary.

### Cross-user data access

Use authenticated user IDs in every finance query and verify ownership before
update or delete operations.

### Dashboard and chart consistency

Apply the same date/category/type filters to summary and chart data sources.

### Production authentication across domains

Support secure cookie mode and exact CORS origin configuration, with
same-origin frontend proxying recommended for local and production use.

## 10. Results

The final project delivers a deployed, responsive finance application with
automated tests, database-backed features, CI, API documentation, database
documentation, screenshots, and a presentation.

## 11. Future Improvements

Potential next steps include receipt OCR, multi-currency support, savings goals,
bank-feed integration, richer account history, and export/import tools.
