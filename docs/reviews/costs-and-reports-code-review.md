# Code review: costs and reports

- **Reviewed:** phone branch `costs-reports`, web branch `mobile-api-costs` (2026-12-21)
- **Against:** `docs/specifications/costs-and-reports.md` (approved) and `CLAUDE.md`
- **Verdict:** Approve, with the limits below

## Checked

- Every web route uses `mobileRoute(..., { admin: true })`; writes run the website's own
  `saveExpense`, `saveSupplierPayment` and `saveSupplier` through `runAction` inside `onlyOnce`.
- Shared code, not copies: `expenseWhere()`, `supplierLedger()`, `payOptions()`, `jobsSummary()`
  and `winRateOf()` are used by both the website's pages and the phone routes. The supplier page
  words its ledger from `supplierLedger()` facts exactly as before.
- The phone recomputes no stored figure. Dues, unpaid amounts, ledger balances, margins and report
  totals come from the server; the phone only formats, colours and draws them.
- Staff: no Costs switch, no Reports or Suppliers rows in More, no "Add a cost" on the work order
  (the work order's `costs` is null for staff); `routeFor` keeps the website for staff.
- Each form makes one request key when it opens; Save is disabled while saving.
- "Discard this?" on Add a cost, Pay a supplier and New supplier when something is typed; it is
  skipped after a successful save.
- Every screen has loading, error with Retry, and empty states.
- Words: every new word has Bangla in `bn.mobile.ts` or comes from the website's `bn.web.ts`
  (synced with `npm run sync:bn`); form labels reuse the website's exact English keys.
- `npm test`: 6 suites, 25 tests pass. `tsc`: 10 errors and `eslint`: 7 errors, the same ones as
  before this branch, all in files it doesn't change. Web: `tsc --noEmit` and `next build` pass.

## Findings fixed during the review

1. Add a cost picked up the new supplier with a set-state call inside an effect (lint error);
   now it subscribes to the hand-back store instead.
2. The quick New supplier form had its own copy of the category list; it now takes the list from
   the server (`GET expenses/options`).
3. An old test expected `/expenses/<id>` to open the website for admins; changed to staff, since
   admins now get the phone screen.

## Limits (not fixed here)

- Not run on a device or simulator, and not run against a database. The web routes were type
  checked and built only.
- Dates are typed as YYYY-MM-DD, as in the Money tab's forms.
- The Money tab's Record payment and Add cheque forms still have no "Discard this?" prompt.
- Server messages (for example "A supplier called “X” already exists.") arrive in English.
