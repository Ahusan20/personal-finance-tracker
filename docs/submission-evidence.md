# Submission Evidence and Reproducibility

## Live deployment

- Frontend: https://personal-finance-tracker-psi-azure.vercel.app
- API health: https://personal-finance-api-tau.vercel.app/api/health
- Repository: https://github.com/Ahusan20/personal-finance-tracker

## Verified evidence

| Evidence | Location |
|---|---|
| Source code | GitHub repository |
| Live login screenshot | `docs/screenshots/live-login.png` |
| Recorded live login walkthrough | `docs/video/pennywise-live-login.webm` |
| Complete feature tour (44 seconds) | `docs/video/pennywise-feature-tour.webm` |
| Dashboard screenshot | `docs/screenshots/dashboard.png` |
| Transactions screenshot | `docs/screenshots/transactions.png` |
| Budget screenshot | `docs/screenshots/budgets.png` |
| Mobile screenshot | `docs/screenshots/mobile-dashboard.png` |
| Presentation | `docs/presentation/Pennywise-Presentation.pptx` |
| Walkthrough script | `docs/demo-script.md` |
| Project report | `docs/project-report.md` |
| API reference | `docs/api.md` |
| Database reference | `docs/database-schema.md` |
| Postman collection | `docs/postman/personal-finance-tracker.postman_collection.json` |

## Exact verification commands

```powershell
npm ci --prefix server
npm ci --prefix client
npm run lint --prefix client
npm run typecheck --prefix server
npm run typecheck --prefix client
npm test --prefix server
npm test --prefix client
npm run build --prefix server
npm run build --prefix client
```

For real database tests, start MongoDB 7 on port 27017 and set:

```powershell
$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017/personal_finance_test"
npm test --prefix server
```

## CI evidence

The repository's GitHub Actions workflow runs lint, server type checking, client
type checking, server tests, client tests, and both production builds. Its MongoDB
7 service container provides the test database.

Latest verified run:

- Run: https://github.com/Ahusan20/personal-finance-tracker/actions/runs/49583051497
- Commit: `eabc832ea7a03ebf0d9af2565698a2a8ee2423ab`
- Result: `success`
