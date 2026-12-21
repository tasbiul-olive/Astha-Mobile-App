# Costs and reports: implementation log

Built 2026-12-21 on phone branch `costs-reports` and web branch `mobile-api-costs`, after the
owner said "Do the rest of phase 4" with the five suggested scope answers. Task list:
`docs/task-breakdown/costs-and-reports-tasks.md`. Code review:
`docs/reviews/costs-and-reports-code-review.md`.

## Phone PR description

## Summary
Admins can now handle costs and reports on the phone. The Money tab gets a fourth switch, Costs, with this month's and this year's costs, what is owed to suppliers and the list of expenses. From there an admin can add a cost (on a job or as overhead, paid now or later), pay a supplier, open a supplier's ledger, and add a new supplier on the spot. More gets Reports (Overview, Profit by job, Win and loss, VAT and AIT) and Suppliers. Staff see none of this.

## Motivation
This finishes phase 4 ("Money: payments, cheques, costs, cash, reports") from the approved spec `docs/specifications/costs-and-reports.md`. Photos of bills, the By client and By product report tabs, Excel and changing or deleting saved costs stay on the website, as the owner chose.

## Implementation details
- **API layer:** types, endpoints, query keys and `refreshCosts()` for the eleven new admin calls.
- **Screens:** `src/features/costs/` (Costs view, Expense, Add a cost, Pay a supplier, Suppliers, Supplier, New supplier) and `src/features/reports/ReportsScreen.tsx`. Routes `app/expenses/*`, `app/suppliers/*`, `app/reports.tsx`, all inside `Stack.Protected`.
- **Rules from the server:** dues, unpaid amounts, ledger balances, margins and report figures all come from the server. The phone words ledger lines with the website's English keys so its Bangla applies.
- **Links:** `routeFor` opens `/expenses...`, `/suppliers...` and `/reports` on the phone for admins, so Today's "Pay" items and supplier search hits now open the phone screens.
- **Forms:** one request key per open form; "Discard this?" when leaving with typed values.

## Testing performed
- `npm test`: 6 suites, 25 tests pass, including the new `__tests__/costs-reports.test.ts`.
- `npm run typecheck`: 10 errors, and `npm run lint`: 7 errors, the same ones as before this branch, in files it doesn't change.
- Not done: no run on a device or simulator, no screenshots, no run against a live API.

## Breaking changes
None.

## Risks and limitations
- Needs the web branch `mobile-api-costs` merged and deployed (after web PRs #20 to #23). Until then these screens show an error.
- Dates are typed as YYYY-MM-DD.

## Base branch
Stacks on `money-tab-build` (phone PR #4). Merge #3, then `aidlc-phase-4`, then #4, then this.

## Related documents
- Spec, spec review, task breakdown, code review: `docs/specifications/costs-and-reports.md`, `docs/reviews/costs-and-reports-spec-review.md`, `docs/task-breakdown/costs-and-reports-tasks.md`, `docs/reviews/costs-and-reports-code-review.md`.

## Web PR description

## Summary
Adds the mobile API's costs, suppliers and reports calls for the phone app, all admin only: `GET costs`, `GET/POST expenses`, `GET expenses/:id`, `GET expenses/options`, `GET expenses/pay-options`, `POST expenses/pay`, `GET/POST suppliers`, `GET suppliers/:id` and `GET reports`.

## Implementation details
- Writes go through the website's own `saveExpense`, `saveSupplierPayment` and `saveSupplier` with an `Idempotency-Key` (the `MobileRequest` table from #23). No database change.
- The Expenses, Pay a supplier, Supplier and Reports pages now share their filters (`expenseWhere()`), pay options (`payOptions()`), ledger (`supplierLedger()`) and report sums (`jobsSummary()`, `winRateOf()`) with the phone, so nothing is copied. The pages look the same.
- `docs/MOBILE_API.md` has a "Costs and reports (phase 4b)" table.

## Testing performed
- `tsc --noEmit` and `next build` pass. Not run against a database.

## Base branch
Stacks on `mobile-api-money` (#23). Merge #20, #21, #22, #23, then this.
