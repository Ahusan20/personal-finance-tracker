# Short Project Demonstration Script (2–3 Minutes)

Use this step-by-step guide when recording your screen walkthrough video of the live deployed app at `https://personal-finance-tracker-psi-azure.vercel.app`.

## Setup Before Recording
- Open `https://personal-finance-tracker-psi-azure.vercel.app` in a clean browser window (1280×720 or 1440×900).
- Have DevTools mobile view ready (e.g., `390×844`) for the final 20 seconds.
- Optional: open your GitHub repo (`https://github.com/Ahusan20/personal-finance-tracker`) in a second tab to briefly show CI/code.

---

## Walkthrough Script

### 1. Intro & Authentication (0:00 – 0:25)
- **On screen:** Show the `/login` or `/register` page. Register a fresh account (or log in with a demo account).
- **Say:** *"Hi, this is Pennywise, a full-stack Personal Finance Tracker built with React, TypeScript, Tailwind CSS, Express, and MongoDB. Users register and log in securely using JWT stored in HttpOnly cookies."*

### 2. Dashboard, Charts & Live Filters (0:25 – 1:05)
- **On screen:** Land on `/dashboard`. Point out the greeting, the 3 summary cards (Total Income, Total Expenses, Current Balance), the category expense Pie Chart, and the monthly trends Bar Chart. Select a category or date range in the filter bar and show the totals and charts updating live.
- **Say:** *"On the dashboard, we get an instant overview of income, expenses, and balance, alongside a category breakdown pie chart and monthly trend bar chart built with Recharts. Filtering by type, category, or date range updates both the metrics and the charts dynamically."*

### 3. Transactions, Recurring & Exports (1:05 – 1:50)
- **On screen:** Navigate to `/transactions`. Add a new expense transaction (e.g., `Food`, `$25.50`, note `Groceries`), watch the toast confirmation, edit or filter it, and click **Export CSV** or **Export PDF**. Scroll down briefly to show the **Recurring transactions** panel.
- **Say:** *"On the Transactions page, users can create, edit, delete, sort, and paginate transactions, with amounts stored in integer cents on the backend to avoid floating-point errors. You can also export filtered transactions as CSV or PDF and configure daily, weekly, or monthly recurring rules."*

### 4. Monthly Budgets & Mobile Responsive View (1:50 – 2:30)
- **On screen:** Navigate to `/budgets`. Set a monthly limit (or point out an over-budget red indicator). Toggle Light/Dark theme in the sidebar, then resize or toggle DevTools mobile emulation (`390×844`) and open the mobile account menu showing Logout and theme controls.
- **Say:** *"On Budgets, users set monthly category caps and track real-time spending progress with over-budget warnings. The app supports light and dark themes, installs as a PWA, and adapts cleanly for mobile screens with full access to navigation and logout."*

### 5. Wrap-Up (2:30 – 2:45)
- **On screen:** Briefly show `/contact` or the GitHub Actions green CI tab.
- **Say:** *"The codebase includes 24 automated Vitest tests running against MongoDB in GitHub Actions and is deployed live on Vercel. Thanks for watching!"*
