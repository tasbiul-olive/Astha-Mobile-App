# Feature spec: Money tab

- **File:** `docs/specifications/money-tab.md` (the review, task breakdown, implementation log, code
  review and branch use the name `money-tab`)
- **Status:** Draft (revised after review: S-1 to S-3 folded in)
- **Author / date:** Claude (specification agent), 2026-12-17
- **Approved by / date:** not yet
- **Mobile phase:** 4, "Money: payments, cheques" (`docs/progress/development-status.md`)
- **Original request:** "Write the Money spec" (the owner, 2026-12-17, as the first trial of the
  AI-DLC workflow).

Sources used: the plan doc "Astha mobile app: plan" (Money rows of the screens and API tables), the
web repo's `staging` branch (`src/app/(app)/{payments,cheques,accounts}`, `src/lib/{accounts,today,
work-order,work-orders}.ts`, `prisma/schema.prisma`), and the mobile repo's `src/api/types.ts`. The
design canvas was not opened for this draft (see Q5).

## 1. Feature overview
The Money tab replaces today's placeholder (`app/(tabs)/money.tsx` shows `PhaseScreen` phase 4).
It lets Astha's people see money owed and received, and record it from the phone:

- **Overview:** to collect, cheques in hand, bills due, recent payments; for admins also money in
  accounts and a 30-day outlook.
- **Record payment** ("Got paid"): against a work order and, for a bill payment, a sent bill.
- **Cheques:** list by status (to deposit, in bank, bounced) and move each one on in one tap; add a
  cheque received.
- **Cash and bank** (admin only): each account's balance and the 30/60/90-day forecast.

Users: admins and staff. Staff can record payments and cheques (the website lets them) but never see
account balances or the forecast. It replaces opening the website's Payments, Cheques and Accounts
pages on the phone.

## 2. Business requirements
- Payments and cheques arrive away from the desk (at a client's office, a bank). Recording them on the
  spot keeps "to collect" and bills right for everyone, the same minute, on the web too.
- Post-dated cheques are easy to forget; the tab shows which to deposit today.
- Admins want the cash position on the phone.

Success: payments and cheques are recorded from the phone without opening the website, and totals on
the phone match the website's Payments, Cheques and Accounts pages for the same day.

## 3. Functional requirements
Overview
- FR-1 The Money tab opens on an overview with: to collect (taka), cheques in hand (taka and count),
  and, for admins only, money in accounts. Figures come from the server.
- FR-2 The overview lists sent bills with a balance due, oldest due date first, each with client,
  job, bill number, due date (or overdue) and balance. Tapping a bill opens Record payment with that
  work order and bill filled in.
- FR-3 The overview lists the latest payments received (newest first), each with client, job, date,
  method and net received; "See all" opens the full payments list.
- FR-4 Admins see a 30-day outlook: money expected in, money due out and balance after, from the
  server's forecast. Staff do not see this block at all.

Payments
- FR-5 The payments list shows payments newest first, paged, with a search box (client, work order
  number, reference) and a month filter.
- FR-6 A payment detail screen shows type, date, method, reference, account, gross, VAT deducted, AIT
  deducted, retention held, net received, linked bill and cheque, and notes.
- FR-7 Record payment takes: work order (searchable), type (Advance, Bill, Security return), bill
  (for type Bill, only that work order's sent bills with a balance), date (default today), method
  (Bank transfer, Cheque, Cash, Mobile banking), reference, account (cash/bank names), gross amount,
  VAT deducted, AIT deducted, retention held, notes. The phone shows net = gross − VAT − AIT −
  retention as the user types; the server works out the saved figure.
- FR-8 On save, the phone shows the server's message and returns to where the user came from; the
  overview, payments list, bills due, cheques, Today and the job are refreshed.
- FR-9 Changing or deleting a saved payment is not offered in this version (see Q2).

Cheques
- FR-10 The cheques screen has tabs: To deposit (Received), In bank (Deposited), Bounced, and All.
  Each row shows client, bank and cheque number, amount, cheque date and, for To deposit, "due today",
  "in N days" or "N days past".
- FR-11 Each cheque row offers only the moves the server allows from its status (Received → Deposited,
  Cleared, Returned; Deposited → Cleared, Bounced, back to Received; Cleared → Bounced; Bounced →
  Deposited, Returned). A move asks for the date (default today) and confirms in one sheet.
- FR-12 Marking a cheque Cleared when it has no payment goes straight to Record payment with the
  cheque, client and amount filled in and method Cheque, as the website does. A cleared cheque with no
  payment also keeps a "Record payment" button for later.
- FR-13 Add cheque takes client, work order (optional, that client's), cheque number, bank, amount,
  cheque date, received date (default today) and notes.

Cash and bank (admin)
- FR-14 Admins see each cash, bank and mobile account with its balance and the total.
- FR-15 Admins see the 30/60/90-day forecast buckets (money in, money out, net, balance after) and
  cheques in hand.

General
- FR-16 Every word on these screens goes through `t()`; Bangla comes from the web's `bn.ts` or
  `bn.mobile.ts`.
- FR-17 Money is shown in ৳ with lakh grouping, the same as the web.

## 4. Non-functional requirements
- Overview loads in one request; lists page at 30 rows.
- Works on a slow mobile connection: skeleton/Loading on first load, cached data shown on return
  (TanStack Query), pull to refresh on every list.
- Bangla and English; numbers stay in the format the web uses.
- Android and iPhone on Expo SDK 58 managed; no new native module.
- Accessibility: every button and amount has a label; text scales with system font size.
- Offline: needs the network. Saving while offline shows an error and keeps the form. (The outbox
  with idempotency keys is phase 5 in the plan.)

## 5. User flows
1. **Look at money:** Money tab → overview (FR-1–4) → pull to refresh.
2. **Got paid on a bill:** overview → bill row → Record payment (work order and bill filled) → enter
   amount, deductions, method, account → Save → back to the overview with a "Saved" message.
   Cancel/back asks "Discard this payment?" if anything was typed.
3. **Got paid, no bill yet (advance):** overview → "+ Record payment" → choose work order → type
   Advance → … → Save.
4. **Cheque received:** Money → Cheques → "+ Add cheque" → fill → Save → it shows under To deposit.
5. **Deposit / clear / bounce:** Cheques → row → move button → date sheet → Confirm → row moves tab.
6. **Cheque cleared, record the payment:** Cheques → In bank → Cleared → "Record payment" (FR-12).
7. **Admin checks cash:** overview → "Cash and bank" → accounts and forecast.

Routes (thin, under `app/`): `(tabs)/money.tsx` (overview), `money/payments.tsx`,
`money/payments/[id].tsx`, `money/record-payment.tsx` (params: workOrderId, invoiceId, chequeId),
`money/cheques.tsx`, `money/add-cheque.tsx`, `money/accounts.tsx`. Screens in `src/features/money/`.

## 6. UI/UX requirements
- Built from `src/ui` (Card, Row, StatTile, Button, Loading, ErrorView, Empty) and `src/ui/forms`;
  colours from `@/theme` only.
- Overview: StatTile row at the top (to collect, cheques in hand, admin: in accounts), then "Bills
  due", "Recent payments", admin "30-day outlook", and buttons "Record payment", "Cheques",
  admin "Cash and bank".
- Record payment: amount fields use the number keypad; net received updates live under the fields;
  Save is disabled while saving.
- Cheque moves: one bottom sheet with the new status, the date and Confirm.
- Empty states: "No bills due", "No payments yet this month", "No cheques to deposit".
- Staff see no admin blocks and no empty space where they would be.
- The plan's design canvas has Money, Record payment, Cheques and Cash and bank screens; the build
  should follow it (not yet compared, Q5).

## 7. API requirements
No money routes exist in `/api/m/v1` today. Every call below is **new, web-repo change needed**,
built the same way as the existing routes: `src/app/api/m/v1/**`, `mobileRoute()` from `src/lib/mobile/auth.ts`
(as `today/route.ts` does), writes through `runAsUser` calling the website's own server actions, errors
as `{error:{code,message}}`.

| Call | Web code it reuses | Answer | Notes |
|---|---|---|---|
| `GET money` | the money tiles the `today` route already works out (`openBills()`, cheques, `loadBook()`), latest payments, `forecast()` in `src/lib/accounts.ts` | `MoneyOverview` | `inAccounts` and `outlook` are `null` for staff, set by the server |
| `GET payments?q=&month=&cursor=` | the query in `payments/page.tsx`, moved into a shared loader in `payments/data.ts` used by the page and the route | `Page<PaymentRow>` | |
| `GET payments/:id` | `payments/[id]` page data | `PaymentDetail` | `not_found` |
| `GET payments/options?workOrderId=` | `getWorkOrderOptions()` in `payments/data.ts` (work orders with due and bills with balance), `accountOptions()` | `PaymentOptions` | account names only, no balances |
| `POST payments` | `savePayment` in `payments/actions.ts` | `{id}` | body = `PaymentInput` without `id`; `invalid` with the action's message |
| `GET cheques?status=&cursor=` | the query in `cheques/page.tsx`, moved into a shared loader | `Page<ChequeRow>` with `nextStatuses` | allowed moves come from the `NEXT` table in `cheques/actions.ts`, moved to `src/lib` and exported so the route and the action use one table |
| `POST cheques` | `saveCheque` in `cheques/actions.ts` | `{id}` | `invalid` |
| `POST cheques/:id/status` | `setChequeStatus` | `{id}` | body `{status, dateISO}`; `invalid` for a move not allowed or a cheque with a payment (staff) |
| `GET accounts` | `loadBook()`, `forecast()` | `AccountsAndForecast` | `admin_only` for staff |

Phone side: new `endpoints.money.*` functions, types in `src/api/types.ts` (hand-copied, as today,
known issue M-series), and `qk` keys `money`, `payments(q, month)`, `payment(id)`,
`paymentOptions(workOrderId)`, `cheques(status)`, `accounts`. A new `refreshMoney()` invalidates
`money`, `payments`, `cheques`, `accounts`, `today` and `jobs` after any money write.

The web repo also needs `docs/MOBILE_API.md` updated with these calls.

## 8. Database changes
None. All models exist (`Payment`, `Cheque`, `Account`, `AccountEntry`, `Invoice`, `WorkOrder`).

## 9. Validation rules
Phone helps; the server's zod schema and checks are final.
- Work order required; type and method from the fixed lists.
- Date required, `YYYY-MM-DD`, default today.
- Gross amount > 0; VAT, AIT, retention ≥ 0 (blank = 0); net must not go below 0 (phone shows
  "VAT, AIT and retention together can't be more than the amount.").
- For type Bill: the server refuses more than is due on the bill or work order and bills that are
  draft or cancelled; the phone shows the balance next to the bill to help.
- Cheque: client, cheque number, bank, amount > 0, cheque date and received date required.
- Amount fields accept digits, one decimal point and commas. The web's `parseAmount` strips commas,
  spaces and ৳ but does not read Bangla digits (০–৯ give NaN), so the phone converts them to
  ASCII before sending.

## 10. Error handling
- Offline / network error: ErrorView with Try again on screens; forms keep what was typed and show
  "No connection. Your payment was not saved."
- `token_expired`: the client refreshes and retries once (existing). `signed_out` /
  `access_removed`: back to login (existing).
- `admin_only` on `GET accounts`: should not happen because staff never see the button; show
  "Only an admin can see this" if it does.
- `invalid`: show the server's message above Save; keep the form.
- `not_found` (payment or cheque deleted on the website): "This record no longer exists", go back and
  refresh the list.
- `server_error`: "Something went wrong. Try again." Form kept.

## 11. Security considerations
- The server leaves out `inAccounts`, `outlook`, balances and forecast for staff; the phone never
  hides admin figures itself.
- Who may do what follows the server actions: any signed-in user records payments and cheques and
  moves cheques; only admins change or delete payments, take back a payment by bouncing its cheque,
  or see accounts.
- No money data is written to AsyncStorage; TanStack Query's cache is in memory only (as today).
- No sharing by WhatsApp or email in this feature.

## 12. Edge cases
- No bills due, no payments, no cheques, no accounts: empty states.
- Amounts in crore (৳1,00,00,000+): StatTile text must fit; shrink or wrap.
- Partial payments: a bill can take several payments; the balance shown is after all of them.
- Double tap on Save: button disabled while saving; the server's over-payment check catches a second
  bill payment, but not a second advance (Q3).
- Bill cancelled or fully paid on the website after the form opened: the server refuses with its
  message; the phone refreshes options.
- Cheque moved on the website meanwhile: the server refuses the move; refresh the list.
- A cheque with a payment that a staff member tries to bounce: server says ask an admin.
- Long Bangla client names and job titles: rows wrap to two lines.
- Cheque dates in the past or far future: show "N days past" / "in N days".

## 13. Acceptance criteria
- [ ] AC-1 (FR-1) Overview tiles match the website's Today figures for the same user.
- [ ] AC-2 (FR-1, FR-4, FR-14, FR-15) A staff login sees no "in accounts", outlook or Cash and bank,
  and `GET accounts` answers `admin_only`.
- [ ] AC-3 (FR-2) Bills due match the website's open bills, oldest due first; tapping one fills
  Record payment.
- [ ] AC-4 (FR-3, FR-5, FR-6) Payments list and detail match the website's Payments page.
- [ ] AC-5 (FR-7, FR-8) A bill payment saved on the phone appears on the website at once, the bill's
  balance drops, and the phone's lists and Today refresh.
- [ ] AC-6 (FR-7) Net shown live equals gross − VAT − AIT − retention; the server's figure is saved.
- [ ] AC-7 (FR-9) No edit or delete is offered for a saved payment.
- [ ] AC-8 (FR-10, FR-11) Each cheque shows only the moves the server lists; a move updates the web.
- [ ] AC-9 (FR-12) A cleared cheque's "Record payment" fills client, amount, method Cheque and links
  the cheque.
- [ ] AC-10 (FR-13) A cheque added on the phone shows under To deposit on phone and web.
- [ ] AC-11 (FR-16, FR-17) Every screen reads correctly in Bangla; taka shows lakh grouping.
- [ ] AC-12 (section 10) Saving offline keeps the form and shows the no-connection message.
- [ ] AC-13 `npm run check` passes, with tests for net working-out and cheque move labels.

## 14. Dependencies and constraints
- **Web repo:** the new routes in section 7, on a new branch off the branch the mobile API lives on.
  The mobile API itself is still on unmerged web PRs (20, 21, 22 for phases 2–3), so these routes stack
  on them. Deploy to Vercel needed before the phone can use them.
- **Mobile repo:** builds on `phase-2-3` (PR 3, open) through the `aidlc` branches.
- **Packages:** none new.
- **Known issues touched:** hand-copied API types; no CI.

Open questions for the owner:
- Q1 Scope: this draft covers payments, cheques, bills due and cash and bank. The knowledge base's
  phase 4 also says costs (expenses, supplier payments) and reports, which are admin-only on the web.
  Include them now, or make them a later spec?
- Q2 Should admins be able to change or delete a saved payment from the phone, or only on the web?
- Q3 Is a double-recorded advance a real risk? If so, the web needs an idempotency key on
  `POST payments` now rather than in phase 5.
- Q4 Should staff see a 30-day outlook without balances (money expected in only), or none at all?
- Q5 The design canvas was not compared for this draft; the build should check the Money, Record
  payment, Cheques and Cash and bank screens against it.
