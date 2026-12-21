# Costs and reports: task breakdown

From the approved spec `docs/specifications/costs-and-reports.md` (owner, 2026-12-21: "Do the rest
of phase 4", with the five suggested answers). The owner's go-ahead covered the build, so this
list was written and followed in the same session rather than approved separately.

| # | Task | Files | Needs | Size | Done when |
| --- | --- | --- | --- | --- | --- |
| 1 | Shared web helpers: `expenseWhere()`, `supplierLedger()`, `payOptions()`, `jobsSummary()`, `winRateOf()`; the website's pages use them | web `src/lib/expenses.ts`, `src/lib/reports.ts`, `expenses/data.ts`, the Expenses, Pay, Supplier and Reports pages | — | M | pages build and show the same figures |
| 2 | Web reads and writes for the phone | web `src/lib/mobile/costs.ts`, 11 routes under `src/app/api/m/v1/` | 1 | M | `tsc` and `next build` pass; every route uses `{ admin: true }` |
| 3 | Web contract | web `docs/MOBILE_API.md` (phase 4b table) | 2 | S | table lists every call |
| 4 | Phone API layer | `src/api/types.ts`, `index.ts`, `query.ts` (`qk`, `refreshCosts`) | 2 | S | types match the routes |
| 5 | Pure helpers and tests | `src/features/costs/costs-logic.ts`, `src/features/reports/report-logic.ts`, `__tests__/costs-reports.test.ts` | 4 | S | tests pass |
| 6 | Costs view in the Money tab, Expense detail | `CostsList.tsx`, `ExpenseScreen.tsx`, `MoneyScreen.tsx` | 4, 5 | M | admins see Costs; staff don't |
| 7 | Add a cost, Pay a supplier, New supplier, with "Discard this?" | `AddCostScreen.tsx`, `PaySupplierScreen.tsx`, `SupplierFormScreen.tsx`, `use-costs.ts` | 6 | L | saves once per key; refreshes |
| 8 | Suppliers and Supplier | `SuppliersScreen.tsx`, `SupplierScreen.tsx` | 4 | M | ledger lines match the website's words |
| 9 | Reports | `ReportsScreen.tsx` | 4, 5 | M | four tabs, year switches kept |
| 10 | Links and entries | `app/` route files, `app/_layout.tsx`, `route-for.ts`, More, work order "Add a cost" | 6–9 | S | `routeFor` tests pass |
| 11 | Words | `src/i18n/bn.mobile.ts`, `npm run sync:bn` | 6–9 | S | every new word has Bangla |
| 12 | Docs and review | knowledge base, status, implementation log, code review | all | S | written |
