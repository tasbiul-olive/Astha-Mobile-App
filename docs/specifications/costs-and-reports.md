# Feature spec: Costs and reports

- **File:** `docs/specifications/costs-and-reports.md` (review: `docs/reviews/costs-and-reports-spec-review.md`,
  branch: `costs-reports`)
- **Status:** Approved: owner questions Q1–Q5 answered with the suggested answers (section 14)
- **Author / date:** Claude (specification-agent), 2026-12-18
- **Approved by / date:** owner, 2026-12-21 ("Do the rest of phase 4", with the five suggested answers as written)
- **Mobile phase:** 4 (Money), second part. The README plan lists phase 4 as "Money: payments,
  cheques, costs, cash, reports"; the Money tab spec (`money-tab.md`, owner's Q1) left costs and
  reports for this spec.
- **Original request:** "Also i want to move on the next phase as well" (owner, 2026-12-18), then,
  asked whether that meant costs and reports or phase 5 (store release, push alerts, offline):
  "Costs and reports". The plan doc lists an "Add a cost" screen ("Photo of the supplier bill, job,
  supplier, category, paid or not") and a "Reports" screen ("Year totals, sales by month, why we
  lost, Excel (admin)"), with the calls `expenses`, `POST expenses`, `expenses/:id/pay`,
  `suppliers` (admin) and `reports?year=&tab=`, `export/:kind`; the design canvas has the
  `Expense` and `Reports` artboards (links in `README.md`).

Written from: mobile branch `money-tab-build` (phone PR #4, commit `8eff21a`), web branch
`mobile-api-money` (web PR #23, commit `11d5075`). Where this spec says "the website", it means the
web code on that branch.

## 1. Feature overview

Today the website keeps costs and reports on admin-only pages (`requireAdmin`): `/expenses`,
`/expenses/new`, `/expenses/<id>`, `/expenses/pay`, `/suppliers`, `/suppliers/<id>` and
`/reports`. On the phone, Today's "Supplier bills to pay" items, supplier search hits and the work order's
"Costs so far" line all lead to the website or nowhere.

This feature brings them to the phone, **for admins only**:

- **Costs** (a fourth switch in the Money tab, "Costs"): tiles for this month, this year and what
  is owed to suppliers; the list of expenses, newest first, with what is unpaid on each.
- **Add a cost:** a supplier's bill or any spending, on a job (job cost) or not (overhead), with
  "Already paid in full" for costs paid on the spot.
- **Pay a supplier:** money paid out to a supplier, for one bill or towards their oldest bills, or
  for an expense that has no supplier.
- **Suppliers:** who is owed how much; one supplier's figures, unpaid bills and ledger; a quick
  "New supplier" (name, category, phone) so a cost from a new supplier can be added on the spot.
- **Reports** (a row in More): one year (January–December or July–June) with Overview, Profit by
  job, Win and loss, and VAT and AIT.

Who uses it: admins. Staff see none of it, because the website shows none of it to staff and the
server leaves it out (`admin_only`). Staff never see an empty "Costs" switch or a Reports row.

**Not in this version** (owner's decisions Q1–Q5 in section 14, suggested answers): photos of
supplier bills (with a later shared Notes and photos spec); the Reports tabs By client and By
product; the Excel download; changing or deleting a saved expense, supplier payment or supplier,
and editing a supplier's details. These stay on the website, and the app offers "Open on website".

## 2. Business requirements

- Costs happen away from the desk: paper is bought at the mill, a printer hands over a memo,
  transport is paid in cash. Adding the cost at once keeps each job's profit, what is owed to
  suppliers and the 30-day cash outlook right.
- Today's "Supplier bills to pay" list tells the owner whom to pay; paying from the same phone closes the
  loop without the website.
- The owner wants to check the year's sales, costs, profit, low-margin jobs, why quotations are
  lost and the VAT and AIT figures from the phone, for example before a meeting or at the bank.

Success looks like: costs are added from the phone on the day they happen ("Jobs with no costs
entered" in Profit by job falls), supplier payments are recorded from Today, and the owner does
not open the website on the phone for these pages.

## 3. Functional requirements

Costs view (Money tab, `app/(tabs)/money.tsx`, switch "Costs", admins only):

- **FR-1** Admins see a fourth switch "Costs" after Payments, Cheques and Bills due. Staff do not
  see it (the app shows it only when the user is an admin; the server answers 403 `admin_only` to
  staff in any case).
- **FR-2** The Costs view shows three tiles from the server: "This month" (expenses dated from the
  1st), "This year (YYYY)" and "You owe suppliers" (red when above ৳0) with "N suppliers with dues"
  under it. Tapping "You owe suppliers" opens Suppliers.
- **FR-3** The expense list shows newest first (by date, then by when it was added), 30 at a time,
  loading more on scroll. Each row: what it was (description, or the category when there is no
  description), category and "bill <ref>" under it, supplier or "—", the job title or "Overhead",
  the amount, and the unpaid amount in red or "Paid" in green.
- **FR-4** Chips filter: All, Job costs, Overhead, Unpaid only; a search box matches what it was,
  bill number, supplier or job, as the website's Expenses page does. Category and date filters can
  come later (the route takes them).
- **FR-5** In the Costs view the button at the bottom is "Add a cost" (instead of "Got paid"),
  and the header has a "Suppliers" button.
- **FR-6** Pull down refreshes the tiles and the list.

Expense detail (`app/expenses/[id].tsx`):

- **FR-7** Shows date, category, what it was, supplier (tap opens the supplier), job (tap opens
  the phone's work order screen) or "Overhead", the supplier's bill number, amount, paid, unpaid,
  private notes, who added it, and the payments made for this bill (date, method, reference,
  amount). Payments to the supplier that were not for one bill can also have paid part of it (they
  go to the oldest bills first); one line says so and the supplier's ledger shows them.
- **FR-8** When something is unpaid, a "Pay" button opens Pay a supplier filled for this expense.
  "Open on website" at the bottom is for changes and deletes.

Add a cost (`app/expenses/new.tsx`, params `workOrderId`, `supplierId`):

- **FR-9** Fields, as the website's expense form: for which job (searchable picker of running
  jobs; first choice "Not for a job (overhead: rent, salary, office…)"), supplier (searchable
  picker; first choice "No supplier (paid on the spot)"; "+ New supplier" opens the quick form and
  comes back with it chosen), category (the website's list, from the server, plus typing any
  other), what was it, amount, date (today by default), supplier's bill / memo no. (optional),
  private notes, and "Already paid in full" which shows: how it was paid (Bank transfer, Cheque,
  Cash, Mobile banking; Cash by default), cheque / transaction no. (optional), from which account
  (optional, the active cash and bank accounts).
- **FR-10** Choosing a supplier fills the category with the supplier's usual category when none
  is chosen yet, as the website does.
- **FR-11** Save sends the cost once, with a request key made when the form opens. On success the
  app goes back to where it came from (the work order screen when a job was chosen and the form
  was opened from it, otherwise the expense detail), refreshes Costs, Suppliers, Money, Today, the
  job and Reports, and shows "Cost saved".
- **FR-12** On the work order screen, an admin's "Costs so far" line gets an "Add a cost" button
  that opens this form with the job filled in.

Pay a supplier (`app/expenses/pay.tsx`, params `supplierId`, `expenseId`):

- **FR-13** Fields, as the website's pay form: supplier (picker showing what is owed to each),
  bill (optional: "Not for one bill" first, then that supplier's unpaid bills with what is unpaid
  on each), amount, date (today by default), how (Bank transfer by default, Cheque, Cash, Mobile
  banking), cheque / transaction no. (optional), from which account (optional), notes.
- **FR-14** Choosing a supplier fills the amount with what is owed to them; choosing a bill fills
  what is unpaid on it. Under "Not for one bill", one line says the payment goes to the opening
  balance and then the oldest bills first (the website's rule in `supplierFigures`).
- **FR-15** Opened for an expense with no supplier, the form shows that expense instead of the
  supplier and bill pickers, with its unpaid amount.
- **FR-16** When the amount is more than what is owed, a note under it says the extra shows as
  paid in advance. This is a hint from the server's figures; the server saves what was typed, as
  the website does.
- **FR-17** Save sends the payment once, with a request key. On success the app goes back,
  refreshes as FR-11 and shows "Payment saved".

Suppliers (`app/suppliers/index.tsx`, `app/suppliers/[id].tsx`, `app/suppliers/new.tsx`):

- **FR-18** Suppliers lists active suppliers by name, with a search box (name, category, phone):
  name, category, phone (tap calls), the date of the last bill, and what is owed ("Paid in advance
  ৳X" when below 0). The top shows "You owe suppliers" and how many suppliers have dues.
- **FR-19** A supplier's screen shows opening balance, bills, paid and "You owe" (or "Paid in
  advance"), then unpaid bills each with "Pay", then the ledger oldest first (opening balance,
  each bill and each payment with the balance owed after it), then notes. Buttons: "Add a cost"
  (supplier filled), "Pay supplier" (supplier filled), call, and "Open on website" for changes.
- **FR-20** "New supplier" (quick form): name (required), category (the website's list or typed),
  phone (optional). Save sends it once with a request key; opened from Add a cost it returns with
  the new supplier chosen.

Reports (`app/reports.tsx`, admins only):

- **FR-21** More shows a "Reports" row to admins only. The screen has two year switches as on the
  website: Jan–Dec or Jul–Jun, and the years the server lists (newest first). This year is chosen
  first.
- **FR-22** Four tabs: Overview, Profit by job, Win and loss, VAT and AIT. The choice of tab and
  year is kept while the app is open.
- **FR-23** Overview: tiles Sales (sent bills, without VAT), Collected (money that reached the
  bank), Expenses (job costs and overhead), Profit (red when below 0) with "N% of sales"; a bar for
  each month with sales and expenses; and a list of months with sales, collected, expenses and
  profit, with the total. When nothing was recorded: "Nothing recorded in this year".
- **FR-24** Profit by job: tiles Jobs, Profit on these jobs, Below 10% margin, Jobs with no costs
  entered; then jobs, lowest margin first: work order number, client and job, stage, billed (or
  order value, marked "on order value"), costs ("none yet" when 0), profit and margin coloured as
  on the website (red below 0, amber below 10%, green otherwise), and "over plan" or "under plan"
  when a planned cost exists. Tap opens the phone's work order screen.
- **FR-25** Win and loss: tiles Win rate (with "N won of M decided"), Lost or expired, Value lost;
  the reasons quotations were lost with count and value; and the competitor rates noted (item,
  who won, their rate, your rate). Tap on a competitor row opens the quotation on the phone.
- **FR-26** VAT and AIT: tiles VAT on your bills, VAT deducted by clients (VDS), AIT deducted by
  clients, Certificates to collect; then each month's VAT on bills, VAT deducted, AIT deducted,
  retention held and certificates, with the total, and the website's note that the owner should ask
  an accountant how these apply.
- **FR-27** At the bottom: "By client, By product and Excel are on the website", which opens
  `/reports?year=<year>` (with `&fy=1` for July–June) on the website.

Links from elsewhere:

- **FR-28** `routeFor` (`src/lib/route-for.ts`) opens these on the phone **for admins**:
  `/expenses` (Money tab, Costs switch), `/expenses/new?workOrderId=&supplierId=`,
  `/expenses/<id>`, `/expenses/pay?supplierId=&expenseId=` (Today's "Pay" items),
  `/suppliers`, `/suppliers/new`, `/suppliers/<id>` (search hits) and `/reports?year=&fy=`. For
  staff these still return `null` (website), as today. `/advances` and `/suppliers/<id>/edit` still
  open the website.

## 4. Non-functional requirements

- **Slow connections:** the expense list pages 30 rows with a cursor; suppliers as one list (the
  website does the same; tens of suppliers); a report year is one call. The last data stays on
  screen while refreshing.
- **Report size:** one year's report is one answer; the jobs list can hold a few hundred rows, so
  the phone renders it with a virtualised list (`FlatList`), not a `ScrollView` of rows.
- **Language:** every word through `t()`; most words already exist on the website (`bn.web.ts`
  after `npm run sync:bn`); new phone words go in `src/i18n/bn.mobile.ts`. Money with lakh grouping
  (`formatBdt`), tiles short (`formatBdtShort`). Month names from each row's `monthISO`, in the
  app's language.
- **Android and iPhone:** same screens; amounts use the decimal keypad; dates as the existing forms
  (`YYYY-MM-DD` text field).
- **Accessibility:** buttons at least 44 pt; the month bars have a text label per month for screen
  readers ("March: sales ৳X, expenses ৳Y"); amounts must not be cut at large text sizes.
- **Offline:** needs the network (known issue M7). A save that fails keeps the form.

## 5. User flows

**A. Paper bought for a job, paid later**
1. Jobs → the work order → "Add a cost" (or Money → Costs → Add a cost and pick the job).
2. Supplier: the paper mill (category fills "Paper"), what "120gsm offset, 40 reams", amount, bill
   no. Leave "Already paid in full" off. Save → back to the work order; "Costs so far" shows the
   new total.

**B. Transport paid in cash, no supplier**
Money → Costs → Add a cost → job or overhead, no supplier, category Transport, amount, "Already
paid in full" on, Cash. Save → the row shows "Paid".

**C. Paying a supplier from Today**
1. Today → "Supplier bills to pay" → "Pay" on a bill → Pay a supplier opens with the supplier, the bill and
   what is unpaid.
2. Choose Bank transfer and the account, type the transaction number. Save → back to Today; the
   item is gone (or shows the smaller amount).

**D. A cost from a new supplier**
Add a cost → supplier → "+ New supplier" → name, category, phone → Save → back in Add a cost with
the supplier chosen and the category filled.

**E. Owner checks the year**
More → Reports → Overview (this year) → Profit by job → taps the lowest-margin job → work order →
back → Jul–Jun → 2025–26.

Back or cancel on any form with typed values asks "Discard this?" (the Money tab spec's flow A
asks the same; the code review should check both are built).

Routes (all inside `Stack.Protected` in `app/_layout.tsx`):

| Route | Screen |
| --- | --- |
| `app/(tabs)/money.tsx` | `MoneyScreen` gets the "Costs" switch (admins) with `CostsList` |
| `app/expenses/new.tsx` | `AddCostScreen` (params: `workOrderId`, `supplierId`) |
| `app/expenses/[id].tsx` | `ExpenseScreen` |
| `app/expenses/pay.tsx` | `PaySupplierScreen` (params: `supplierId`, `expenseId`) |
| `app/suppliers/index.tsx` | `SuppliersScreen` |
| `app/suppliers/[id].tsx` | `SupplierScreen` |
| `app/suppliers/new.tsx` | `SupplierFormScreen` (param: `returnTo` = `cost` when opened from Add a cost) |
| `app/reports.tsx` | `ReportsScreen` |

Screens and hooks go in `src/features/costs/` and `src/features/reports/`.

## 6. UI/UX requirements

- Follow the design canvas artboards `Expense` and `Reports`. Where the canvas and this spec
  differ, this spec wins (for example the canvas shows a bill photo; photos are Q1).
- Reuse `src/ui`: `StatTile`, `Card`, `Row`, `Chip`/`ChipRow`, `Badge`, `Field`, `PickerField`,
  `Sheet` (job, supplier and bill pickers), `BottomBar` (Save), `Fab` ("Add a cost"), `TotalLine`,
  `Loading`, `Empty`, `ErrorView`. Reuse the Money tab's pickers and account list where they fit
  (do not copy them).
- Month bars: plain `View`s with heights from the figures (no chart package); colours as the
  website (sales green `#17733f`, expenses amber `#d08a1e`) through the theme.
- Margin colours from the theme's danger, warning and success tones, as the website's
  `marginTone`.
- Every screen has loading, error with retry, and empty states. Empty words come from the website:
  "No expenses yet" / "No expenses match", "No suppliers yet", "Nothing recorded in this year", "No
  jobs in this year", "No lost quotations in this year".
- Staff: no Costs switch, no Reports row, no "Add a cost" on the work order. No empty space where
  these would be.

## 7. API requirements

None of these calls exist yet. All are **new, web-repo change needed**: routes under
`src/app/api/m/v1/`, each made with `mobileRoute(..., { admin: true })` (403 `admin_only` for
staff), and for writes running the website's own server action with `runAction` inside
`onlyOnce` (as `payments/route.ts` does). Where a page builds its data inline, that code moves into
a shared function that both the page and the route call; nothing is copied. The web
`docs/MOBILE_API.md` gets a "Costs and reports (phase 4b)" table.

Existing calls reused: `GET accounts` is not needed (account options come with each form);
`GET work-orders/:id` (exists, `work-orders/[id]/route.ts`) already sends `costs` to admins;
`GET search` (exists) already sends supplier hits to admins; `GET today` (exists) already sends
`supplierBills` to admins with `/expenses/pay?...` links.

| # | Call | Answer | Built from (web) |
| --- | --- | --- | --- |
| 1 | `GET costs` | `{ monthStartISO, thisMonth, thisYear, year, owedToSuppliers, suppliersOwing }` | the tiles of `expenses/page.tsx` (aggregates from the 1st of the month and of the year) and `suppliers/page.tsx` (`loadPayables().totalDue`, count of suppliers with `due > 0`) |
| 2 | `GET expenses?kind=job\|overhead&unpaid=1&category=&from=&to=&q=&before=` | `{ items, nextBefore }`, 30 a page; item: `id, dateISO, category, description, reference, amount, unpaid, supplier {id,name} \| null, workOrder {id,title} \| null` | the `where` and `orderBy` of `expenses/page.tsx`, moved to a shared `expenseWhere()`; `unpaid` from `loadPayables().unpaidByExpense`; cursor as `paymentList` in `lib/mobile/money.ts` |
| 3 | `GET expenses/:id` | item above plus `notes, paid, createdBy, payments: [{ id, dateISO, method, reference, amount }]` | `expenses/[id]/page.tsx`; `paid` = amount − unpaid (as the page); `payments` = `ExpensePayment` rows with this `expenseId` only |
| 4 | `GET expenses/options?workOrderId=&supplierId=` | `{ suppliers: [{ id, label, category }], workOrders: [{ id, label }], categories, accounts: [{ id, name }], draft }` | `supplierOptions()`, `workOrderOptions()` (`expenses/data.ts`), `EXPENSE_CATEGORIES` plus used categories (`expenses/page.tsx`), `accountOptions()`, the filling in `expenses/new/page.tsx` |
| 5 | `POST expenses` | header `Idempotency-Key`; body = the website's `ExpenseInput` without `id`; answers `{ id, workOrderId }` | `saveExpense` (`expenses/actions.ts`) via `runAction`; `{ ok:false, error }` → 400 `invalid` |
| 6 | `GET expenses/pay-options?supplierId=&expenseId=` | `{ suppliers: [{ id, name, due, bills: [{ id, label, unpaid }] }], standalone: { id, label, unpaid } \| null, accounts, draft }` | `expenses/pay/page.tsx`, moved to a shared `payOptions()` in `expenses/data.ts` |
| 7 | `POST expenses/pay` | header `Idempotency-Key`; body = the website's `PayInput`; answers `{ supplierId, expenseId }` | `saveSupplierPayment` via `runAction` |
| 8 | `GET suppliers?q=` | `{ totalDue, owing, items: [{ id, name, category, phone, due, lastBillISO }] }` | `suppliers/page.tsx` (active suppliers only, by name) and `loadPayables()` |
| 9 | `GET suppliers/:id` | `{ supplier: { id, name, contactName, phone, email, address, category, notes, isArchived }, figures: { opening, billed, paid, due }, unpaidBills: [{ id, dateISO, reference, category, description, unpaid }], ledger: [{ kind: "bill"\|"payment", dateISO, amount, balance, expenseId, category, description, reference, jobTitle, method, paymentReference, forBill: { reference, description } \| null, notes }] }` | `suppliers/[id]/page.tsx`; its ledger building moves to a shared `supplierLedger()` in `lib/expenses.ts` |
| 10 | `POST suppliers` | header `Idempotency-Key`; body `{ name, category, phone }`; answers `{ id, name, category }` | `saveSupplier` (`suppliers/actions.ts`) via `runAction`, `id` left out, other fields empty |
| 11 | `GET reports?year=&fy=1` | `{ years, year, fiscal, label, overview: { totals, months }, jobs: { count, profit, lowMargin, noCost, items }, winLoss: { won, decided, winRate, lostCount, lostValue, lossReasons, competitors }, tax: { totals, months } }` | `reportYears()` and `buildYearReport()` in `lib/reports.ts`; `jobs` summary and `winLoss` figures worked out on the server as `reports/page.tsx` does (moved to shared helpers, not copied); `clients` and `products` left out (Q2) |

The ledger sends facts, not sentences: the website builds its ledger lines with its own `t()`
on the server ("Bill {ref}", "Job: {title}", "For bill {ref}"), so the phone builds the same lines
with the same English keys through its `t()`, and the website's Bangla (`bn.web.ts`) applies. The
opening balance is `figures.opening`, shown as the first ledger line as on the website.

The report's month rows carry `monthISO` (`YYYY-MM`, worked out on the server with
`yearOfMonth()`), so July–June years name their months right without the phone knowing the rule.

Errors and how the app reacts: `invalid` / `missing_fields` → the server's message above Save,
form kept; `not_found` → message, go back; `admin_only` → message and back (a staff user should
never reach these screens); `token_expired` → refresh and retry (client); `signed_out` → login;
`server_error` / offline → message with Retry, form kept.

App side:

- `endpoints`: `costs`, `expenses`, `expense`, `expenseOptions`, `saveExpense`, `payOptions`,
  `paySupplier`, `suppliers`, `supplier`, `saveSupplier`, `report`.
- `types.ts`: `CostsSummary`, `ExpenseRow`, `ExpenseDetail`, `ExpenseOptions`, `ExpenseDraft`,
  `PayOptions`, `PayDraft`, `SupplierRow`, `SupplierDetail`, `LedgerRow`, `YearReport` (phone
  shape), `ReportMonth`, `ReportJob`, `LossReason`, `CompetitorRate`, `TaxMonth`.
- `qk`: `costs`, `expenses(kind, unpaid, q)`, `expense(id)`, `expenseOptions(params)`,
  `payOptions(params)`, `suppliers(q)`, `supplier(id)`, `report(year, fiscal)`.
- A `refreshCosts()` beside `refreshMoney()`: after a cost, supplier payment or new supplier it
  invalidates `costs`, `expenses`, `expense`, `suppliers`, `supplier`, `payOptions`,
  `expenseOptions`, `report`, and also `money` and `accounts` (the 30-day outlook and the forecast
  count supplier dues), `jobs` (the job's costs) and `today` (Supplier bills to pay).

## 8. Database changes

The phone has no database. Web side: **none**. The duplicate protection table `MobileRequest`
comes with web PR #23 and is reused for `POST expenses`, `POST expenses/pay` and `POST suppliers`.

## 9. Validation rules

On the phone (help only; the server checks again):

- Add a cost: category required; amount > 0; date `YYYY-MM-DD`; amounts accept commas (the
  website's `parseAmount`). Job and supplier optional.
- Pay a supplier: a supplier chosen (or the expense with no supplier); amount > 0; date required.
- New supplier: name required.
- Server messages shown as they come (from `saveExpense`, `saveSupplierPayment`, `saveSupplier`):
  "Choose or type a category.", "Enter the amount.", "That supplier no longer exists.", "That work
  order no longer exists.", "Choose the supplier you paid.", "That bill belongs to another
  supplier.", "That expense no longer exists.", "Supplier name is required.", "A supplier called
  “X” already exists." (names are matched without case).

## 10. Error handling

- Offline or server error on Save: message with Retry; the form stays as typed.
- `invalid` on Save: the server's message above Save; form kept.
- `token_expired` during Save: the client refreshes and repeats once with the same request key.
- `signed_out`: login screen; the typed form is lost (as the rest of the app).
- `admin_only` anywhere: message and back. A user whose role changed from admin to staff while the
  app was open meets this; the next `me` refresh hides the Costs switch and Reports row.
- Report load error: message with Retry; the year and tab switches stay usable.

## 11. Security considerations

- Every call is admin only on the server (`mobileRoute(..., { admin: true })`), matching the
  website's `requireAdmin` on every costs, suppliers and reports page and action, and the plan's
  rule that staff never receive cost, profit, expense or report fields. The phone hides the
  entries for staff, but the server is what keeps the data out.
- Writes go through the website's own server actions as the phone's user (`runAction`), so the
  same checks and job change logs apply ("Cost added: …").
- Expense notes are private; they are shown only on the admin's expense screen.
- Phone numbers open the dialer only; nothing is shared by WhatsApp or email from these screens.
- No account numbers are shown beyond what the website shows (account name, cheque or transaction
  number).

## 12. Edge cases

- Empty: no expenses, no suppliers, a year with nothing recorded; tiles show ৳0.
- Large amounts: crore on tiles (`৳1.42 Cr`), full figures in lists; the jobs list keeps the
  margin visible when the amount is long.
- Partial supplier payments: a bill paid in parts shows only what is unpaid; a payment not for one
  bill pays the opening balance and then the oldest bills, so the unpaid on several rows can change
  at once (the list refreshes).
- Paid more than owed: the supplier shows "Paid in advance ৳X" (FR-16, FR-18).
- An expense with no supplier and "Already paid in full": shows "Paid" at once.
- A supplier archived on the website: not in the pickers or the list, but an expense or link to it
  still opens its screen (the server includes the chosen one, as `supplierOptions(include)` does).
- A job no longer running: not in the job picker unless it is the one passed in (as
  `workOrderOptions(include)` does); the server checks the job still exists.
- Changed on the website meanwhile (expense deleted, supplier removed): the server answers
  `not_found` or its message; the app goes back and refreshes.
- Sent twice on a weak connection: the same request key returns the first answer; nothing is saved
  twice. Save is disabled while saving; a new form gets a new key.
- July–June years: the label is "2025–26"; months run July to June.
- New supplier with a name that already exists (any case): the server refuses with its message;
  the quick form stays open so the user can pick the existing supplier instead.
- Long Bangla category names: chips scroll sideways; rows wrap to two lines.

## 13. Acceptance criteria

- [ ] AC-1 (FR-1, FR-21, section 11) An admin sees the Costs switch and the Reports row; a staff user sees neither, and every call in section 7 with a staff token answers 403 `admin_only`.
- [ ] AC-2 (FR-2) The Costs tiles match the website's Expenses page (This month, This year) and Suppliers page (You owe suppliers, suppliers with dues).
- [ ] AC-3 (FR-3, FR-4, FR-6) Expenses load 30 at a time, newest first; each chip and a search return the same rows as the website's Expenses page with the same filter; pull down refreshes.
- [ ] AC-4 (FR-5) In the Costs view the bottom button reads "Add a cost" and the header has Suppliers; other views keep "Got paid".
- [ ] AC-5 (FR-7, FR-8) Expense detail shows every field listed, the payments against it, and "Pay" only when something is unpaid; "Open on website" opens `/expenses/<id>`.
- [ ] AC-6 (FR-9, FR-10, FR-12) Add a cost lists running jobs and active suppliers; choosing a supplier fills its category when empty; "Already paid in full" shows method, reference and account; the work order's "Add a cost" opens it with the job filled.
- [ ] AC-7 (FR-11) Save creates one expense; the job's "Costs so far", Costs, Suppliers, Today and Reports show it after the refresh; "Cost saved" shows.
- [ ] AC-8 (FR-13, FR-14, FR-15) Pay a supplier fills the amount from the supplier's dues or the chosen bill; an expense with no supplier shows only that expense; the "Not for one bill" line shows.
- [ ] AC-9 (FR-16, FR-17) Paying more than owed shows the paid-in-advance note and saves; after Save the supplier's dues and the bill's unpaid amount match the website.
- [ ] AC-10 (FR-18, FR-19) Suppliers and one supplier's figures, unpaid bills and ledger (with running balance) match the website's Suppliers pages, in English and in Bangla.
- [ ] AC-11 (FR-20) New supplier with only a name saves; opened from Add a cost it returns with that supplier chosen.
- [ ] AC-12 (FR-21, FR-22) Reports opens on this year, Jan–Dec, Overview; switching to Jul–Jun or another year reloads; the tab and year stay when leaving and coming back.
- [ ] AC-13 (FR-23–FR-26) Each of the four tabs shows the same figures as the website's Reports page for the same year and year type.
- [ ] AC-14 (FR-24, FR-25) Tapping a job opens the phone's work order screen; tapping a competitor row opens the phone's quotation screen.
- [ ] AC-15 (FR-27) The website link opens `/reports?year=<year>` with `&fy=1` for July–June.
- [ ] AC-16 (FR-28) For an admin, Today's "Supplier bills to pay" items, supplier search hits and `/expenses...`, `/suppliers...`, `/reports` links open the phone screens; for staff they still open the website; `/advances` and `/suppliers/<id>/edit` open the website.
- [ ] AC-17 (section 7, 8) Sending the same cost, supplier payment or new supplier twice with the same key saves one record and both answers are the same; a request with no key is refused.
- [ ] AC-18 (section 4) Every new word shows in Bangla with Bangla on; amounts use lakh grouping; the month bars have screen-reader labels.
- [ ] AC-19 (section 4, 10) Every screen has loading, error with Retry and empty states; a failed Save offline keeps the form.
- [ ] AC-20 `npm run check` passes; pure helpers (paid-in-advance hint, margin tone, month bar heights, route mapping for the new links) have tests in `__tests__/`.

## 14. Dependencies and constraints

**Web-repo changes (before the phone can use this):**

1. The eleven routes in section 7 and the "Costs and reports (phase 4b)" table in
   `docs/MOBILE_API.md`, with these moves to shared code (no copies): `expenseWhere()` from
   `expenses/page.tsx`, `payOptions()` from `expenses/pay/page.tsx`, `supplierLedger()` from
   `suppliers/[id]/page.tsx`, and the jobs summary and win-rate sums from `reports/page.tsx`. Follow
   this repo's skill `mobile-api-change`.
2. These go on a new web branch built on `mobile-api-money` (web PR #23), because the mobile API
   and `MobileRequest` are only in open PRs #21–#23. Merge order: web #20, #21, #22, #23, then this
   PR, deploy, then the phone PR.
3. The phone work builds on the Money tab (phone PR #4, branch `money-tab-build`), which stacks on
   PR #3. This spec is on branch `costs-reports` from `money-tab-build`.

**Packages:** none new with the suggested answers. Q1 (photos) would add `expo-image-picker` and
probably `expo-image-manipulator`; Q3 (Excel on the phone) would add `expo-file-system` and
`expo-sharing`.

**Known issues touched:** M1 (hand-copied types) grows; M5 applies again (the screens need the new
routes deployed); M7 (no offline) stays.

**Owner questions (answered 2026-12-21: the suggested answer for each):**

- **Q1 Photos of supplier bills.** The plan's "Add a cost" includes a photo. It needs a camera
  package and a new upload route, and the same upload serves challans, POs and VDS certificates.
  *Suggested:* leave photos out of this spec and write one "Notes and photos" spec for every record
  later.
- **Q2 Which report tabs.** The website has six. *Suggested:* Overview, Profit by job, Win and loss,
  and VAT and AIT on the phone; By client and By product (wide tables) stay on the website.
- **Q3 Excel download.** *Suggested:* stays on the website (FR-27), so no file packages are added.
- **Q4 New supplier on the phone.** Without it, a cost from a new supplier can't be added away from
  the desk. *Suggested:* yes, a quick form with name, category and phone (FR-20); full details and
  editing on the website.
- **Q5 Changes and deletes.** *Suggested:* changing or deleting a saved expense, supplier payment or
  supplier stays on the website, as for payments and cheques in the Money tab.

Facts not found and assumed (correct them if wrong): costs and reports are admin only on the phone
because every website page and action for them uses `requireAdmin`; the Costs view belongs in the
Money tab (rather than its own tab) because the tab bar has five places already used.
