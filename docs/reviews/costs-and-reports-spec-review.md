# Spec review: Costs and reports

- **Spec:** `docs/specifications/costs-and-reports.md` (In review, 2026-12-18)
- **Reviewer / date:** Claude (specification-review-agent), 2026-12-18
- **Checked against:** web branch `mobile-api-money` (PR #23, `11d5075`): `expenses/page.tsx`,
  `expenses/actions.ts`, `expenses/data.ts`, `expenses/new/page.tsx`, `expenses/[id]/page.tsx`,
  `expenses/pay/page.tsx`, `expenses/pay/PayForm.tsx`, `suppliers/page.tsx`,
  `suppliers/[id]/page.tsx`, `suppliers/actions.ts`, `reports/page.tsx`, `lib/reports.ts`,
  `lib/expenses.ts`, `lib/expense.ts`, `lib/accounts.ts`, `lib/today.ts`, `lib/targets.ts`,
  `lib/mobile/*`, `api/m/v1/{payments,today,search,work-orders/[id]}`; mobile branch
  `money-tab-build` (`8eff21a`).

## Summary

Every template section is filled, every FR has an AC, and every call is marked **new, web-repo
change needed** with the web code it comes from. No costs, suppliers or reports route exists in
the mobile API today, which the spec says. All of it is admin only on the website
(`requireAdmin` on every page and action, `ADMIN_TARGETS` for supplier and expense), and the spec
keeps it admin only on the server. Five findings were fixed in the spec on the same branch. Five
owner questions remain, and they change scope, so the verdict is Changes needed until the owner
answers.

## Findings

| # | Level | Section | Finding | Fix (done in the spec) |
| --- | --- | --- | --- | --- |
| 1 | Blocking | 7 (#9) | The supplier ledger was to send the website's ready-made `text` and `sub`. The website builds them with `t()` and filled-in values on the server ("Bill {ref}", "Job: {title}"), so the phone could not translate them: the Bangla keys would never match. | The ledger now sends facts (kind, category, description, reference, job title, method, payment reference, bill paid for, notes); the phone builds the lines with the same English keys through `t()`. AC-10 checks Bangla too. |
| 2 | Should fix | 7 (#11), 4 | Report month rows are numbered 0–11 from the start of the chosen year; for July–June the phone would need the fiscal rule to name them. | Each month row carries `monthISO` from the server (`yearOfMonth()`); the phone only formats it. |
| 3 | Should fix | FR-7, 7 (#3) | "Payments made against this expense" would miss payments to the supplier that were not for one bill but paid part of it (oldest bills first, `supplierFigures`), so paid and the list could disagree. | The list is "payments made for this bill" (rows with this `expenseId`), with one line saying other payments may have paid part of it and are on the supplier's ledger. |
| 4 | Should fix | 9, 12 | `saveSupplier` refuses a name that already exists (case ignored): "A supplier called “X” already exists." The spec did not list it. | Added to the server messages and the edge cases; the quick form stays open. |
| 5 | Should fix | 1, 2, 5, 7, 13 | The Today section is titled "Supplier bills to pay" (`today/route.ts`), not "Pay suppliers"; "Pay" is the item's button. | Wording fixed throughout. |
| 6 | Suggestion | FR-4, 7 (#2) | The website's Expenses page also filters by category and date range. | `GET expenses` takes them; the phone shows the four chips and search now. Kept. |
| 7 | Suggestion | 6 | No chart package is needed for the month bars. | Kept: plain views, the website's colours through the theme. |

Checked and found right (no change): the `saveExpense` fields and "Already paid in full" (one
`ExpensePayment` on the spot), the supplier's category filling an empty category, running jobs
only in the picker (`workOrderOptions`), archived suppliers only when already chosen
(`supplierOptions`); `saveSupplierPayment`'s rules (supplier or expense needed, bill must be the
supplier's, no upper limit, so paid-in-advance is allowed and shown, not refused);
`loadPayables()` and `supplierFigures()` (bill first, then opening balance, then oldest bills);
`buildYearReport()` and `reportYears()`; win rate on the website summed from `clients` rows (now
done on the server for the phone); `CompetitorRow.quotationId` for the tap in FR-25; Today's
`supplierBills` admin only with `/expenses/pay?supplierId=&expenseId=` links; search sends
supplier hits to admins only; the work order route sends `costs` to admins only; `forecast()` in
`lib/accounts.ts` uses supplier payables, so `refreshCosts()` must refresh `money` and `accounts`;
`MobileRequest` and `onlyOnce()` from PR #23 cover the three new writes; `runAction` runs
`requireAdmin` actions as the phone's user; Expo SDK 58: no new packages with the suggested
answers; screens follow `Stack.Protected`, React Query, `t()`.

## Open questions that change scope (owner)

- **Q1 Photos of supplier bills:** suggested later, in one "Notes and photos" spec.
- **Q2 Report tabs:** suggested Overview, Profit by job, Win and loss, VAT and AIT on the phone.
- **Q3 Excel:** suggested website only.
- **Q4 New supplier on the phone:** suggested yes, name, category and phone.
- **Q5 Changes and deletes:** suggested website only.

## Verdict

**Changes needed**: no findings left in the spec; the owner's answers to Q1–Q5 decide the scope.
Once they answer and the spec is updated, this review is checked again, and the owner's approval
is still needed before the task breakdown.
