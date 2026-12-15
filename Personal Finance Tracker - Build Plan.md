# Personal Finance Tracker - Build Plan

## 1. Purpose

This plan converts the project requirements in this folder into a build-ready
MERN application. The primary source is `Personal Finance Tracker.pdf`.
`personal finance tracker web.mp4` confirms the same Node.js/Express stack,
schedule, use cases, and deployment goals. `personal web java .mp4` shows an
alternate Java/Spring Boot backend; that alternative is documented in Section
19 but is not mixed into the primary architecture.

The application will be responsive, secure, and deployable with free tools,
open-source packages, and free-tier hosting. Paid services are not required.

## 2. Final Product Decision

### Primary stack

- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS
- State: React Context plus reducer for authentication and app data
- Charts: Recharts
- Forms: React Hook Form
- Validation: Zod
- HTTP: Axios
- Routing: React Router
- Backend: Node.js + Express + TypeScript
- Database: MongoDB Atlas + Mongoose
- Authentication: JWT in a secure HTTP-only cookie
- Deployment: Vercel for frontend, Render for backend, MongoDB Atlas for database

### Why this stack

- It directly follows the PDF and web project-allocation video.
- It is suitable for a two-week MVP.
- It has a large free ecosystem and strong community support.
- It keeps the backend and frontend independently deployable.

### Java alternative

The Java video specifies Spring Boot instead of Express. If Java is mandatory,
replace only the backend section with Spring Boot, Spring Security, Spring Data
MongoDB, and JJWT. Keep the React frontend, MongoDB database, API contract,
screens, tests, and deployment goals unchanged.

## 3. MVP Scope

### Included

- Registration and login
- Secure protected routes
- Logout
- Add income and expense transactions
- Categorize transactions
- Add notes and dates
- View transaction history
- Delete transactions
- Filter by date, category, and transaction type
- Sort by newest/oldest date
- Dashboard summary cards:
  - Income
  - Expenses
  - Current balance
- Pie chart for category-wise expenses
- Bar chart for monthly income and expenses
- Recent transactions
- Responsive mobile/tablet/desktop layout
- Loading, empty, validation, success, and error states
- Toast notifications
- Production deployment
- README and walkthrough

### Explicitly excluded from the MVP

- Recurring transactions
- Bank account synchronization
- PDF export
- Monthly email reports
- PWA/offline mode
- Dark mode
- Receipt OCR
- Multi-currency support
- Administrative roles

These are bonus features and must not block the MVP.

## 4. Success Criteria

The project is complete when:

1. A new user can register, log in, and access a protected dashboard.
2. A user can add income and expenses with category, amount, notes, and date.
3. Dashboard totals update immediately after a transaction is added or deleted.
4. Category pie chart and monthly bar chart reflect the stored data.
5. Filtering changes the transaction list and chart values.
6. A user cannot read or modify another user's transactions.
7. Logout removes access to protected routes.
8. The application is usable at mobile, tablet, and desktop widths.
9. The frontend, backend, and database are deployed and connected.
10. Automated tests cover authentication, authorization, CRUD, calculations,
    and the main browser flow.

## 5. Application Architecture

```text
React/Tailwind frontend
        |
        | Axios + JSON
        v
Express REST API
        |
        | Mongoose
        v
MongoDB Atlas
```

The frontend does not access MongoDB directly. All database operations pass
through authenticated API routes. Calculation rules live in backend services
or shared backend utilities so they are testable and consistent.

### Repository structure

```text
personal-finance-tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── charts/
│   │   │   ├── dashboard/
│   │   │   ├── layout/
│   │   │   └── transactions/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── types/
│   │   └── utils/
│   ├── public/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   └── package.json
├── .github/workflows/
├── .gitignore
├── docker-compose.yml
└── README.md
```

Use a monorepository for the MVP. Keep `client` and `server` separate packages
with independent scripts.

## 6. Data Model

### User

```text
User
- _id: ObjectId
- name: string
- email: string, unique, lowercase
- passwordHash: string
- createdAt: Date
- updatedAt: Date
```

Never return `passwordHash` from API responses.

### Category

The MVP can use a fixed set of categories:

- Income: Salary, Freelance, Investment, Other Income
- Expense: Housing, Food, Transport, Utilities, Health, Entertainment,
  Education, Shopping, Other Expense

The first version should store categories as constants. If categories become
user-editable, create a `Category` collection later.

### Transaction

```text
Transaction
- _id: ObjectId
- userId: ObjectId, indexed
- type: "income" | "expense"
- amount: integer minor units
- category: string
- note: string
- date: Date
- createdAt: Date
- updatedAt: Date
```

Store money in integer minor units, such as cents, to avoid floating-point
rounding errors. Use `amountInMinorUnits` in the database and convert to a
display currency only in the UI.

### Required indexes

- `transactions.userId`
- `transactions.userId + date`
- `transactions.userId + category`
- `transactions.userId + type`
- `users.email` unique

## 7. API Contract

All protected endpoints require a valid JWT cookie. Every database query that
returns or mutates transactions must include the authenticated `userId`.

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Register and login responses return the user profile, not a password or token.
The JWT is placed in an HTTP-only, secure cookie.

### Transactions

```text
GET    /api/transactions
POST   /api/transactions
GET    /api/transactions/:id
PATCH  /api/transactions/:id
DELETE /api/transactions/:id
```

Supported `GET /api/transactions` query parameters:

```text
from=YYYY-MM-DD
to=YYYY-MM-DD
category=category-name
type=income|expense
sort=date_desc|date_asc
page=1
limit=20
```

The API should return:

```json
{
  "items": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

### Dashboard and reports

```text
GET /api/dashboard/summary
GET /api/dashboard/category-expenses
GET /api/dashboard/monthly-trends
```

For the MVP, the frontend may derive charts from a transaction response. A
backend summary endpoint is preferred because it makes calculations testable
and avoids sending all records to the browser.

### Standard error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid.",
    "fields": {
      "amount": "Amount must be greater than zero."
    }
  }
}
```

## 8. Validation and Security Rules

### Input validation

- Name: 2-50 characters
- Email: valid format, normalized to lowercase
- Password: minimum 8 characters, maximum 72 characters
- Amount: positive integer minor units
- Type: exactly `income` or `expense`
- Category: present in the allowed category list and compatible with type
- Note: maximum 250 characters
- Date: valid ISO date, not in the future unless explicitly allowed

### Authentication and authorization

- Hash passwords with bcrypt or Argon2; never store plain text.
- Use short-lived JWT access tokens.
- Store JWT in an HTTP-only, `Secure`, `SameSite=Lax` cookie.
- Use `SameSite=None` only when a cross-site deployment requires it.
- Add CSRF protection when cookies are accepted from cross-site requests.
- Protect every transaction and dashboard route.
- Scope every query by `req.user.id`.
- Return `404` for a transaction that does not belong to the user instead of
  revealing existence.
- Use a generic login error for invalid credentials.

### HTTP hardening

- Configure CORS to allow only the frontend origin.
- Use Helmet for security headers.
- Apply rate limiting to auth and transaction write endpoints.
- Set request-body limits.
- Do not expose stack traces in production.
- Keep secrets in environment variables.
- Never commit `.env` files or credentials.

## 9. Frontend Pages and Components

### Pages

1. `/` - Landing page or redirect to login/dashboard
2. `/login` - Login form
3. `/register` - Registration form
4. `/dashboard` - Summary, charts, and recent transactions
5. `/transactions` - Filterable transaction history
6. `/transactions/new` - Add transaction form
7. `/transactions/:id/edit` - Edit transaction form
8. `/not-found` - 404 page

### Shared components

- `AppShell`
- `Sidebar`
- `MobileNav`
- `PageHeader`
- `LoadingSpinner`
- `EmptyState`
- `ErrorMessage`
- `ConfirmDialog`
- `StatCard`
- `TransactionForm`
- `TransactionTable`
- `TransactionRow`
- `FilterBar`
- `Pagination`
- `CategoryPieChart`
- `MonthlyTrendChart`
- `ToastProvider`

### UX requirements

- Mobile-first Tailwind breakpoints
- Accessible labels and keyboard navigation
- Visible focus states
- Submit buttons disabled during requests
- Error text adjacent to the relevant field
- Confirmation before deletion
- Toast after add/edit/delete/login/logout
- Skeleton or spinner for loading
- Empty state for a new account
- Responsive chart containers

## 10. Dashboard Calculation Rules

The dashboard must use the same calculation rules everywhere.

```text
income = sum(income transactions)
expenses = sum(expense transactions)
balance = income - expenses
```

For a selected month:

```text
monthlyIncome = sum(income where date is in month)
monthlyExpenses = sum(expense where date is in month)
monthlyBalance = monthlyIncome - monthlyExpenses
```

Category expense chart:

```text
categoryTotal = sum(expenses grouped by category)
```

Monthly bar chart:

```text
monthTotalIncome = sum(income by month)
monthTotalExpense = sum(expenses by month)
```

Use UTC date boundaries on the server. Convert display dates with `Intl` in
the browser. Do not derive totals from a partially filtered transaction list
unless the UI explicitly indicates that the values are filtered.

## 11. Free Components and Tools

| Purpose | Free option | Reason |
|---|---|---|
| Frontend | React + Vite | Fast, standard, open source |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS | Responsive utilities |
| Routing | React Router | Standard SPA routing |
| Forms | React Hook Form | Reusable form state |
| Validation | Zod | Shared schema validation |
| HTTP | Axios | Interceptors and error handling |
| Charts | Recharts | React-native chart components |
| Icons | Lucide React | Free icon set |
| Toasts | React Hot Toast | Lightweight notifications |
| Backend | Node.js + Express | Directly matches requirements |
| Database | MongoDB Atlas free tier | Managed MongoDB |
| ODM | Mongoose | Schema and validation |
| Auth | jsonwebtoken + bcrypt | JWT and password hashing |
| Security | Helmet + express-rate-limit | Headers and request limiting |
| Testing | Vitest + Supertest | Backend unit/integration tests |
| UI testing | React Testing Library | Component behavior tests |
| Browser testing | Playwright | End-to-end tests |
| Linting | ESLint + Prettier | Consistent code |
| Design | Figma free plan | Wireframes and review |
| API testing | Postman free plan | Manual endpoint testing |
| Version control | Git + GitHub | Source control and CI |
| CI | GitHub Actions | Free public-repository CI |
| Frontend hosting | Vercel free tier | React deployment |
| Backend hosting | Render free tier | Express deployment |
| Monitoring | Render logs + browser console | Free initial monitoring |

Free-tier limits and availability change. Verify current limits before using
the deployment platform for a live demo.

## 12. Environment Variables

### Client

```text
VITE_API_URL=/api
```

Use `/api` when Vercel rewrites proxy the backend. Use a direct backend URL only
for local development or if cross-origin cookies are intentionally configured.

### Server

```text
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=long-random-secret
JWT_EXPIRES_IN=15m
CLIENT_ORIGIN=http://localhost:5173
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

Generate `JWT_SECRET` with a cryptographically secure random generator. Do not
reuse a sample secret.

## 13. Detailed 14-Day Schedule

### Day 1 - Project setup and wireframe

- Create `client` and `server` projects.
- Configure TypeScript, ESLint, Prettier, and npm scripts.
- Create Tailwind theme and base styles.
- Create MongoDB Atlas cluster and database user.
- Create a simple Figma wireframe or pen-and-paper flow.
- Create initial GitHub repository and `.gitignore`.
- Verify local frontend/backend startup.

### Day 2 - Shared foundation

- Create Express app and health endpoint.
- Add MongoDB connection and shutdown handling.
- Create the User and Transaction Mongoose models.
- Add Zod validation and standard error response.
- Create frontend layout, routing, and API client.
- Add environment-variable examples.

### Day 3 - Registration and login

- Implement registration, password hashing, and duplicate-email handling.
- Implement login and JWT cookie issuance.
- Implement `/auth/me` and logout.
- Add auth middleware and protected API routes.
- Add registration/login UI and validation.

### Day 4 - Auth state and protected routes

- Add auth Context and a bootstrap current-user request.
- Add protected route wrapper.
- Add redirect behavior for logged-out users.
- Add loading state during auth bootstrap.
- Add auth tests.

### Day 5 - Transaction API

- Implement transaction create/list/get/update/delete.
- Scope every query to authenticated `userId`.
- Add date/category/type filters and pagination.
- Add ownership checks and standard API errors.
- Add transaction API integration tests.

### Day 6 - Transaction UI

- Create transaction form.
- Add income/expense type controls.
- Add category selector, amount, date, and note fields.
- Connect form to API.
- Add loading, validation, success, and error states.

### Day 7 - Transaction history

- Create transaction table/cards.
- Add filter bar and sorting.
- Add pagination.
- Add edit and delete actions.
- Add confirmation dialog and toast feedback.

### Day 8 - Dashboard summary

- Implement summary endpoint or service.
- Create reusable stat cards.
- Calculate income, expenses, and balance.
- Add recent transactions.
- Add empty dashboard state.

### Day 9 - Charts

- Add category-wise expense pie chart.
- Add monthly income/expense bar chart.
- Add responsive chart containers.
- Ensure chart values update after transaction changes.
- Add chart empty state.

### Day 10 - Dashboard UX

- Add greeting and current-month context.
- Add loading skeletons.
- Add error retry behavior.
- Verify all dashboard values against backend calculations.
- Add dashboard component tests.

### Day 11 - Responsive design

- Optimize mobile navigation.
- Convert tables to card layouts on small screens.
- Test all pages at mobile, tablet, and desktop widths.
- Fix chart overflow and form layout.
- Verify keyboard and focus behavior.

### Day 12 - Testing and security

- Add backend unit/integration tests.
- Add frontend component tests.
- Add Playwright main-flow test.
- Run security review for ownership and auth.
- Add rate limiting and Helmet.
- Run a complete test pass.

### Day 13 - Deployment

- Add production environment variables.
- Deploy MongoDB Atlas database.
- Deploy Express backend to Render.
- Deploy React frontend to Vercel.
- Configure API rewrite and secure cookies.
- Test registration, login, CRUD, and dashboard in production.

### Day 14 - Documentation and polish

- Refactor duplicated code.
- Run lint, type check, tests, and production builds.
- Write README with setup, environment, commands, and architecture.
- Add screenshots and a short walkthrough video.
- Record known limitations and bonus-feature backlog.

## 14. Test Strategy

### Backend unit tests

- Password hashing and comparison
- Transaction amount validation
- Date range normalization
- Income/expense calculation
- Category grouping
- Monthly grouping

### Backend integration tests

- Register duplicate and unique users
- Login success and failure
- Protected route rejection without cookie
- Create/list/get/update/delete transaction
- Cross-user transaction access rejection
- Filter and pagination
- Dashboard summary

### Frontend component tests

- Login and registration form validation
- Transaction form validation
- Protected route redirect
- Loading, empty, and error states
- Transaction delete confirmation
- Dashboard stat values

### Browser end-to-end test

1. Register a new account.
2. Log in.
3. Add an income transaction.
4. Add an expense transaction.
5. Verify dashboard income, expenses, and balance.
6. Verify category and monthly charts contain data.
7. Filter transactions.
8. Edit a transaction.
9. Delete a transaction.
10. Log out.
11. Confirm protected routes redirect to login.

### Quality gates

Every pull request must pass:

```text
npm run lint
npm run typecheck
npm test
npm run build
```

The browser test should run against a disposable test database or a dedicated
test environment.

## 15. Deployment Plan

### MongoDB Atlas

- Create a free cluster.
- Create a dedicated database user.
- Allow the backend host's network access.
- Store the connection URI as a secret.
- Create a database backup/export procedure.

### Render backend

- Set the root directory to `server`.
- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Add all server environment variables.
- Enable health check at `/api/health`.
- Use a persistent service if the free tier sleeps; document the cold-start
  behavior.

### Vercel frontend

- Set the root directory to `client`.
- Build command: `npm run build`
- Output directory: `dist`
- Configure a rewrite from `/api/*` to the Render backend.
- Set `VITE_API_URL=/api`.

### Production checks

- Registration and login
- Cookie issuance and expiration
- Protected route behavior
- Transaction create/list/update/delete
- Dashboard calculations
- Mobile layout
- Browser console errors
- API health endpoint

## 16. Implementation Order and Dependencies

The following sequence prevents rework:

1. Project setup and database connection
2. User model and authentication
3. Auth middleware and protected routes
4. Transaction model and API
5. Transaction form and history
6. Summary service and dashboard
7. Charts
8. Responsive UX
9. Tests
10. Deployment
11. Documentation

Do not begin chart UI before the transaction API and calculation contract are
stable. Do not begin deployment before production environment variables and
cookie behavior are tested locally.

## 17. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Free hosting sleeps or has cold starts | Add clear loading feedback and document first-request delay |
| Auth cookies fail across domains | Prefer same-origin Vercel API rewrite; test production cookies |
| Money rounding errors | Store integer minor units and test calculations |
| Cross-user data access | Scope every query to `userId`; integration-test ownership |
| Chart data mismatch | Centralize calculation rules and test summary service |
| Scope creep | Keep bonus features in a backlog |
| MongoDB connection failures | Validate URI, network access, and startup error logs |
| Secrets committed to Git | Use `.env.example`, `.gitignore`, and secret scanning |
| Mobile chart overflow | Use responsive containers and test narrow widths |

## 18. README Requirements

The README should include:

- Project overview and screenshots
- Live demo URL
- Features
- Tech stack
- Architecture diagram
- Local setup commands
- Environment variables
- MongoDB setup
- API endpoint summary
- Test commands
- Deployment instructions
- Known limitations
- Bonus-feature backlog
- License

## 19. Java/Spring Boot Alternative

If Java is selected instead of Node.js:

### Backend replacements

- Express -> Spring Boot
- Mongoose -> Spring Data MongoDB
- Zod -> Bean Validation
- jsonwebtoken -> JJWT
- bcrypt -> Spring Security password encoder
- Supertest -> MockMvc or Spring Boot Test

### Keep unchanged

- React + TypeScript + Vite frontend
- Tailwind CSS
- Recharts
- MongoDB Atlas
- API routes and response shapes
- Authentication behavior
- Dashboard rules
- UI pages and components
- Test scenarios
- Deployment goals

Do not build both backend implementations. Select one backend before coding.

## 20. First Commands

Run these commands only after the project structure is created:

```text
# Frontend
cd client
npm create vite@latest . -- --template react-ts
npm install
npm install tailwindcss @tailwindcss/vite react-router-dom axios
npm install react-hook-form zod @hookform/resolvers
npm install recharts react-hot-toast lucide-react

# Backend
cd ../server
npm init -y
npm install express mongoose jsonwebtoken bcrypt cookie-parser cors helmet
npm install express-rate-limit dotenv zod
npm install -D typescript tsx @types/node @types/express
npm install -D @types/jsonwebtoken @types/bcrypt @types/cookie-parser
npm install -D vitest supertest mongodb-memory-server
```

The exact package versions should be pinned by `package-lock.json` after
installation. Use `npm ci` for reproducible builds.

## 21. Definition of Done

The project is done when all MVP acceptance criteria pass, production
deployment works, the README is complete, and the repository has:

- A clean folder structure
- TypeScript checks
- Linting and formatting
- Backend and frontend tests
- A browser end-to-end test
- No committed secrets
- Production environment examples
- A deployed live demo
- A short walkthrough video

No bonus feature is required for completion.
