# Feature spec: Money tab

- **File:** `docs/specifications/money-tab.md` (review: `docs/reviews/money-tab-spec-review.md`,
  branch: `money-tab`)
- **Status:** Approved by Logipi 2026-12-18 ("Start building"); built on branch `money-tab-build`, waiting for code review
- **Author / date:** Claude (specification-agent), 2026-12-18
- **Approved by / date:** not yet
- **Mobile phase:** 4 (Money) in `docs/progress/development-status.md`
- **Original request:** "Write the Money tab spec" (owner, 2026-12-18). The plan doc lists the tab as
  "Payments, cheques, bills due; 30-day outlook; Got paid", with "Record payment", "Cheques" and
  "Cash and bank (admin)" screens, and the design canvas has the `Money`, `RecordPayment`,
  `Cheques` and `CashForecast` artboards (links in `README.md`).

Written from: mobile branch `aidlc-phase-4` (commit `ea5d21a`), web branches `staging` and
`mobile-api-sales` (PR #22, commit `4fe9c03`). Where this spec says "the website", it means the
web code on those branches.

## 1. Feature overview

Today the Money tab is a placeholder (`app/(tabs)/money.tsx` shows `PhaseScreen`), and money
records found on Today, in search and in the bell open the website (known issue M6).

The Money tab lets the owner and staff handle money coming in, away from the desk:

- **Payments:** money received (advances, bill payments, retention returned), newest first.
- **Cheques:** client cheques to deposit, in the bank, cleared, bounced or returned; one tap moves a
  cheque on.
- **Bills due:** sent bills not fully paid, overdue ones first, each with a "Got paid" button.
- **Got paid (Record payment):** record a payment against a work order and bill, with VAT, AIT and
  retention the client kept back, and the net that reached the account worked out.
- **Cash and bank (admins only):** balance of each account and the 30/60/90-day forecast.

Who uses it: admins and staff. Staff see the same screens except Cash and bank and the 30-day
outlook, because the website shows those to admins only (`/accounts` uses `requireAdmin`).

It replaces opening these website pages on the phone: `/payments`, `/payments/new`,
`/payments/<id>`, `/cheques`, the Unpaid tab of `/bills`, and `/accounts`.

**Not in this version** (owner's decisions Q1 and Q2 in section 14): costs (expenses, supplier
bills and supplier payments) and reports, which get their own spec later; advance requests;
hand-typed cash book entries; and changing or deleting a saved payment or cheque. These stay on the
website and the app opens the website for them.

## 2. Business requirements

- Payments and cheques happen away from the desk: a client hands over a cheque at their office, or
  a bank transfer arrives while the owner is out. Recording it at once keeps Today, the bills and
  the bell right for everyone.
- Post-dated cheques must be deposited on their date; a missed date costs days of cash.
- The owner wants to see what is still owed and, as admin, how much cash there will be.

Success looks like: payments and cheques are recorded from the phone on the same day, cheques are
deposited on their date (the Today "Cheques to deposit" list stays short), and nobody needs the
website on the phone for these pages.

## 3. Functional requirements

Money tab home (`app/(tabs)/money.tsx`):

- **FR-1** The tab shows the month name and two tiles: "Received this month" (total settled by
  payments dated from the 1st of this month) and "Still to collect" (total left on sent bills),
  with the number of overdue bills under it. The figures come from the server.
- **FR-2** Admins see one line under the tiles: "Next 30 days: ৳X in, ৳Y out", which opens Cash and
  bank. Staff don't see it, because the server sends `null` for them.
- **FR-3** Three switches choose the list below: Payments, Cheques, Bills due. Payments is the
  default. The choice is kept while the app is open.
- **FR-4** A green "Got paid" button opens Record payment with nothing filled in.
- **FR-5** Admins see a bank button in the header that opens Cash and bank. Staff don't.
- **FR-6** Pull down refreshes the tiles and the open list.

Payments list:

- **FR-7** Payments show newest first, 30 at a time, loading more on scroll. Each row: client, what
  it was for (Advance, Bill payment with bill number, or Retention returned), how it came (method
  and reference), date, the amount settled, and "net ৳…" under it when VAT, AIT or retention was
  kept back.
- **FR-8** Chips filter by what it was for (Everything, Advance, Bill payment, Retention returned)
  and a search box matches client, job title, PO number or cheque/transaction number, as the
  website's Payments page does. Method and date filters can come later (the route takes them).
- **FR-9** Tapping a payment opens Payment detail: client, work order (tap opens the phone's work
  order screen), bill, date, method, reference, account, amount settled, VAT, AIT, retention, net
  received, notes, and who recorded it. "Open on website" is at the bottom for changes.

Cheques:

- **FR-10** A line at the top shows the total and count of cheques in hand (to deposit plus
  deposited), and chips choose: To deposit (default), In bank, Cleared, Bounced or returned, All,
  each with its count.
- **FR-11** Each cheque card shows bank and cheque number, client and job, amount, the date on the
  cheque and the date received, and a status line: "Deposit today", "N days past its date",
  "Can deposit in N days" (to deposit); "In bank N days, check if it cleared" (deposited);
  cleared, bounced or returned with the date. To deposit is sorted by the date on the cheque,
  oldest first; the other chips by the date on the cheque, latest first, as on the website.
- **FR-12** Each card offers only the moves the server says this user may make on this cheque.
  The website's moves (`NEXT` in `cheques/actions.ts`) are: To deposit → Deposited, Cleared,
  Returned; Deposited → Cleared, Bounced, Back to "to deposit"; Cleared → Bounced; Bounced →
  Deposited, Returned; Returned → none. A cheque that has a payment can only be marked Bounced, and
  only by an admin, so staff see no buttons on it. The move is dated today.
- **FR-13** Marking a cheque Cleared that has no payment yet opens Record payment filled from the
  cheque (as the website does with `/payments/new?chequeId=`). A cleared cheque without a payment
  shows a "Record payment" button.
- **FR-14** Marking Bounced or Returned asks first ("Mark this cheque bounced?"). When the cheque
  has a payment, the question says the payment will be taken back and the bill shows as due again.
- **FR-15** "Add cheque" opens a form: client, work order (optional, only that client's jobs),
  cheque number, bank, amount, date on the cheque, date received (today by default), notes.
- **FR-16** Opening a cheque from Today, search or the bell (`/cheques?highlight=<id>`) opens the
  Cheques list on the right chip with that cheque marked.

Bills due:

- **FR-17** Lists sent bills with money left on them: bill number, client, job, what is left, and
  "overdue N days" in red when past its due date (or 30 days after the bill date when it has none,
  the website's `overdueFrom`). Overdue bills come first, oldest first; then the rest by bill date.
- **FR-18** Each bill has "Got paid", which opens Record payment with that work order and bill
  filled in and the amount set to what is left. Tapping the row opens the phone's work order screen.

Record payment (`Got paid`):

- **FR-19** Fields, as the website's payment form: work order (searchable picker of open jobs),
  what it is for (Bill payment, Advance, Retention returned; Bill payment by default), bill
  (optional: "Any sent bill on this job", then that job's sent bills with what is left on each;
  the oldest unpaid is chosen first), date
  (today by default), amount it settles, VAT kept, AIT kept, retention kept, how (Bank transfer,
  Cheque, Cash, Mobile banking), reference (cheque or transaction number), into account
  (optional, the active cash and bank accounts), notes.
- **FR-20** Choosing a bill fills the amount with what is left on it. VAT, AIT and retention have
  quick % buttons; "Reached you" (net) updates as the user types, using the website's formula
  (amount − VAT − AIT − retention). It is a preview; the server saves its own figure.
- **FR-21** Save sends the payment once, with a request key made when the form opens (section 7),
  so a repeat after a lost answer is saved only once. On success the app goes back, refreshes Money, Today, the
  jobs and the bell count, and shows "Payment saved". When the method is Cheque or VAT was kept, a
  note reminds the user to keep the VDS certificate (photos come in a later phase).
- **FR-22** Opened from a cheque, the form is filled from the cheque (method Cheque, reference
  "bank number", amount, date cleared, work order) and the server links the cheque to the payment.
- **FR-23** Opening a website address `/payments/new?workOrderId=&invoiceId=&type=&chequeId=`
  (Today's "Record payment" items) opens this form filled the same way.

Cash and bank (admins only, read only):

- **FR-24** Shows the total in all accounts today, then each active account (name, kind: Bank,
  Cash or Mobile, balance), then three forecast blocks (Next 30 days, 31–60, 61–90) each with money
  in, money out and the balance after, and one line on how the forecast is made.
- **FR-25** Staff can't open it; if a staff user reaches it (for example from a link), the server's
  `admin_only` message is shown.

Links from elsewhere:

- **FR-26** `openHref` (`src/lib/open-href.ts`) opens these on the phone: `/payments`,
  `/payments/<id>`, `/payments/new?...`, `/cheques...`, `/accounts` (admins). All other money pages
  (`/expenses`, `/suppliers`, `/advances`, `/bills/<id>`) still open the website.

## 4. Non-functional requirements

- **Slow connections:** each list is one call of at most 30 rows (bills due and cheques are capped
  by the server, see section 7). Tiles and the open list load in parallel. Last data stays on screen
  while refreshing (TanStack Query).
- **Large lists:** payments page with a cursor (`before`); cheques up to 300 per chip, as the
  website; bills due as one list (the website builds it the same way).
- **Language:** every word through `t()`; Bangla for new phone words in `src/i18n/bn.mobile.ts`.
  Money in ৳ with lakh grouping (`formatBdt`), tiles in short form (`formatBdtShort`).
- **Android and iPhone:** same screens; number fields use the decimal keypad; date fields as the
  existing forms do (`YYYY-MM-DD` text field, as `BillScreen.tsx`).
- **Accessibility:** buttons at least 44 pt, labels on icon buttons (bank button: "Cash and bank"),
  text scales with the phone's text size without cutting amounts.
- **Offline:** needs the network (known issue M7). A save that fails offline keeps the form.

## 5. User flows

**A. A client pays a bill by bank transfer**
1. Money tab → Bills due → "Got paid" on the bill (or Today → overdue bill → Record payment).
2. Record payment opens with the job, the bill and the amount left. User types VAT 7.5% (quick
   button) and AIT; "Reached you" updates. Chooses Bank transfer and the account; types the
   transaction number.
3. Save → back to Bills due; the bill is gone or shows the smaller amount; Payments shows it first.
   Back/cancel at step 2 asks "Discard this payment?" when anything was typed.

**B. A client hands over a post-dated cheque**
1. Money → Cheques → Add cheque. Picks client, optional job, types number, bank, amount, the date
   on the cheque; received is today. Save.
2. On its date the cheque shows "Deposit today" (also on Today). User taps Deposited.
3. A few days later: Cleared → Record payment opens filled from the cheque → Save. Or Bounced →
   confirm → the cheque moves to Bounced (and any payment is taken back, admins only).

**C. Owner checks cash (admin)**
Money → bank button (or the "Next 30 days" line) → Cash and bank → back.

**D. Staff look up a payment**
Money → Payments → search "PO 4471" → tap → Payment detail → "Open on website" to change it.

Routes (all inside `Stack.Protected` in `app/_layout.tsx`):

| Route | Screen |
| --- | --- |
| `app/(tabs)/money.tsx` | `src/features/money/MoneyScreen.tsx` (tiles, switches, three lists) |
| `app/payments/new.tsx` | `RecordPaymentScreen` (params: `workOrderId`, `invoiceId`, `type`, `chequeId`) |
| `app/payments/[id].tsx` | `PaymentScreen` |
| `app/cheques/new.tsx` | `ChequeFormScreen` |
| `app/cash.tsx` | `CashScreen` (admins) |

The Cheques and Bills due lists live inside the Money tab; `/cheques?highlight=` opens the tab with
the Cheques switch on.

## 6. UI/UX requirements

- Follow the design canvas artboards `Money`, `RecordPayment`, `Cheques`, `CashForecast`. Where the
  canvas and this spec differ, this spec wins (for example the canvas shows the 30-day line to
  everyone; here it is admin only, as on the website).
- Reuse `src/ui`: `StatTile` (tiles), `Card` and `Row` (lists), `Chip`/`ChipRow` (filters),
  `Badge` (cheque status: blue to deposit, amber deposited, green cleared, red bounced, grey
  returned, the website's colours), `Field`, `PickerField`, `Sheet` (work order and bill pickers),
  `BottomBar` (Save), `Fab` ("Got paid"), `TotalLine` (net), `Loading`, `Empty`, `ErrorView`.
- Segmented switch for Payments / Cheques / Bills due: three `Chip`s in a row is enough; a new
  shared component only if review asks for it.
- Every list has loading, error with retry, and empty states. Empty words come from the website:
  "No payments yet", "No cheques to deposit", "Nothing is due on sent bills".
- Admins see: bank button, 30-day line, Cash and bank. Staff see neither; they never see an empty
  space where these would be.

## 7. API requirements

None of the money calls exist yet. All are **new, web-repo change needed**: routes under
`src/app/api/m/v1/` that check the phone's token with `mobileRoute` and, for writes, run the
website's own server action with `runAction` (as `challans/route.ts` does). No rule is copied. The
web `docs/MOBILE_API.md` gets a "Money (phase 4)" table.

Existing call reused: `GET work-orders/:id` (exists, `work-orders/[id]/route.ts`) for the work
order screen opened from a payment or bill; `GET today` (exists) keeps its `summary`.

| # | Call | Answer | Built from (web) |
| --- | --- | --- | --- |
| 1 | `GET money` | `{ monthStartISO, receivedThisMonth, toCollect, overdueBills, chequesInHand: { amount, count }, outlook: { moneyIn, moneyOut } \| null }` | sums as `payments/page.tsx` (gross since the 1st); `openBills()` and `overdueFrom()` in `lib/today.ts`; cheques as `today/route.ts`; `outlook` = first bucket of `forecast(loadBook().total)` in `lib/accounts.ts`, **admins only, `null` for staff** |
| 2 | `GET payments?type=&method=&from=&to=&q=&before=` | `{ items, nextBefore }`, 30 a page, newest first; item: `id, dateISO, client, workOrder {id,title,woNumber} \| null, type, invoiceNo \| null, method, reference, grossAmount, vatDeducted, aitDeducted, retentionHeld, netReceived` | the `where`, `orderBy` and search of `payments/page.tsx`; cursor as `quotationList` in `lib/mobile/sales.ts` |
| 3 | `GET payments/:id` | the item above plus `bankAccount, account {id,name} \| null, notes, createdBy, chequeId \| null` | `payments/[id]/page.tsx` |
| 4 | `GET payments/options?workOrderId=&invoiceId=&type=&chequeId=` | `{ workOrders: [{ id, label, due, bills: [{ id, invoiceNo, netPayable, balance }] }], accounts: [{ id, name }], draft }`; `draft` is the filled form | `getWorkOrderOptions()` (`payments/data.ts`), `accountOptions()` (`lib/accounts.ts`), the filling logic of `payments/new/page.tsx` |
| 5 | `POST payments` | header `Idempotency-Key`; body = the website's `PaymentInput` without `id`; answers `{ id, workOrderId }` | `savePayment` (`payments/actions.ts`) via `runAction`; `{ ok:false, error }` → 400 `invalid` with the message |
| 6 | `GET bills/due` | `{ items: [{ id, invoiceNo, workOrderId, clientId, client, job, dateISO, dueISO, overdueFromISO, balance }] }` sorted as FR-17 | `openBills()` and `overdueFrom()` in `lib/today.ts` |
| 7 | `GET cheques?tab=WAITING\|DEPOSITED\|CLEARED\|BOUNCED\|ALL&highlight=` | `{ counts, inHand: { amount, count }, items: [{ id, status, bank, chequeNo, amount, chequeDateISO, receivedDateISO, depositedDateISO, clearedDateISO, bouncedDateISO, client {id,name}, workOrder {id,number,title} \| null, paymentId, notes, next: [statuses this user may set] }] }`, at most 300 | `cheques/page.tsx`; `next` worked out on the server from the same `NEXT` map as `setChequeStatus` (moved to a shared export, not copied), the payment link and the user's role |
| 8 | `GET cheques/options` | `{ clients: [{ id, name }], jobs: [{ id, clientId, label }] }` | the client and job lists of `cheques/page.tsx` |
| 9 | `POST cheques` | header `Idempotency-Key`; body `{ clientId, workOrderId, chequeNo, bank, amount, chequeISO, receivedISO, notes }`; answers `{ id }` | `saveCheque` (`cheques/actions.ts`) via `runAction`, `id` left out |
| 10 | `POST cheques/:id/status` | body `{ status, dateISO }`; answers `{ ok: true }` | `setChequeStatus` via `runAction`; error → 400/409 `invalid` with its message |
| 11 | `GET accounts` | `{ total, accounts: [{ id, name, kind, balance }], forecast: [{ label, moneyIn, moneyOut, balanceAfter }], inHand }` | `loadBook()` and `forecast()` in `lib/accounts.ts`; route made with `mobileRoute(..., { admin: true })` → 403 `admin_only` for staff |

Errors and how the app reacts: `invalid` / `missing_fields` → the server's message under the form,
form kept; `not_found` → message, go back; `admin_only` → message; `token_expired` →
refresh and retry (client does this); `signed_out` → login; `server_error` / offline → message with
Retry, form kept.

App side:

- `endpoints` (`src/api/index.ts`): `money`, `payments`, `payment`, `paymentOptions`,
  `savePayment`, `billsDue`, `cheques`, `chequeOptions`, `saveCheque`, `setChequeStatus`, `accounts`.
- `types.ts`: `MoneySummary`, `PaymentRow`, `PaymentDetail`, `PaymentOptions`, `PaymentDraft`,
  `BillDue`, `ChequeRow`, `ChequeList`, `ChequeOptions`, `CashBook`, and `PaymentType`,
  `PaymentMethod`, `ChequeStatus` string unions mirrored from the Prisma enums.
- `qk` (`src/api/query.ts`): `money`, `payments(type, q)`, `payment(id)`, `paymentOptions(params)`,
  `billsDue`, `cheques(tab)`, `chequeOptions`, `accounts`.
- A `refreshMoney()` beside `refreshSales()`: after a payment or cheque change it invalidates
  `money`, `payments`, `billsDue`, `cheques`, `accounts`, plus `jobs`, `today` and `me` (bell
  count), because a payment changes the job's money and Today.

## 8. Database changes

The phone has no database. Web side: one small new table for duplicate protection (owner's
decision Q3), for example `MobileRequest { key, userId, route, response, createdAt }`, unique on
`key` and `userId`, with a migration. `POST payments` and `POST cheques` take an
`Idempotency-Key` header (a random id the phone makes once per form). When the same user sends the
same key again, the route answers the saved first answer and saves nothing new. A missing key is
refused with 400 `invalid`. Keys older than 7 days can be removed. No other table changes.

## 9. Validation rules

On the phone (help only; the server checks again with the same rules):

- Record payment: work order chosen; bill optional (as on the website); amount > 0; VAT, AIT,
  retention ≥ 0 and together not more than the amount ("Reached you" can't go below 0); date
  `YYYY-MM-DD`; amounts accept commas (`৳1,20,000`) the way the website's `parseAmount` does.
- Server rules shown as its own message (from `savePayment`): only a sent bill takes a payment; a
  bill payment can't be more than is due on the job or on that bill; a cheque can only go to a
  payment from the same client for the same net amount; only an admin can change a saved payment.
- Add cheque: client, cheque number, bank, amount > 0, both dates required; the job must belong to
  the client (server message: "That work order belongs to another client.").
- Cheque moves: only the moves in FR-12; a cheque with a payment can only be marked Bounced, and
  only by an admin (server messages).

## 10. Error handling

- Offline or server error on Save: message with Retry; the form stays as typed.
- `invalid` on Save (for example "Only ৳1,20,000 is due on bill AE/B/2026/0049."): shown above the
  Save button; form kept so the user can fix the amount.
- `token_expired` during Save: the client refreshes and repeats once; the user sees nothing.
- `signed_out`: login screen; the typed form is lost (same as the rest of the app).
- `admin_only` on Cash and bank: message and back.
- A cheque move refused (for example staff marking a cheque with a payment bounced): the server's
  message in an alert; the list refreshes so the card shows its real status.

## 11. Security considerations

- Admin-only figures are left out by the server: `outlook` is `null` and `GET accounts` answers
  403 for staff. The phone never works them out.
- Payment and cheque writes go through the website's server actions as the phone's user
  (`runAction`), so the same roles, checks, change logs and admin notices apply ("Payment
  recorded", "Cheque bounced").
- Staff can record payments and cheques and move cheques, as on the website; only admins change or
  delete a saved payment (stays on the website in this version) and take back a payment by
  bouncing its cheque.
- No account numbers are shown beyond what the website shows (account name, cheque number).
- Nothing is shared by WhatsApp or email from this tab. "Open on website" uses `openOnWeb`.

## 12. Edge cases

- Empty lists: no payments, no cheques on a chip, nothing due; tiles show ৳0.
- Large amounts: lakh and crore (`৳1.42 Cr` on tiles, full `৳1,42,00,000` in lists); long amounts
  must not push the client name off the row.
- Partial payments: a bill paid in parts shows only what is left; paying the rest removes it from
  Bills due.
- Payment or cheque sent twice on a weak connection: the repeat carries the same request key, so
  the server answers the first result and saves nothing new (section 8). The Save button is
  disabled while saving. A new form gets a new key.
- A bill cancelled or a job changed on the website while the form is open: the server refuses with
  its message; the app refreshes the options.
- A cheque moved on the website meanwhile: the move may be refused with the server's message (for
  example "A cheque that is cleared can't be marked deposited.", or "This cheque has a payment
  recorded. Ask an admin to mark it bounced, so the payment is taken back."); the list refreshes.
- A cheque already linked to a payment, opened from Record payment: the server answers "That cheque
  already has a payment recorded."; the app shows it and goes back.
- Cleared cheque amount differs from the net typed: server message tells the cheque amount.
- No accounts set up: "Into account" shows "None" and is optional.
- Month change at midnight: "Received this month" uses the server's date (Asia/Dhaka on the web).
- Long Bangla words on chips and tiles: chips scroll sideways; tiles wrap to two lines.

## 13. Acceptance criteria

- [ ] AC-1 (FR-1) Tiles show the server's `receivedThisMonth`, `toCollect` and overdue count; values match the website's Payments (this month) and Bills (unpaid) pages.
- [ ] AC-2 (FR-2, FR-5, FR-25) An admin sees the 30-day line and bank button; a staff user sees neither, and `GET accounts` with a staff token answers 403 `admin_only`.
- [ ] AC-3 (FR-3, FR-6) Switching lists and pulling down reloads the open list and tiles; the chosen list stays when leaving and coming back to the tab.
- [ ] AC-4 (FR-4) "Got paid" opens an empty Record payment form.
- [ ] AC-5 (FR-7) Payments load 30 at a time and the next 30 on scroll, newest first, with net shown only when something was kept back.
- [ ] AC-6 (FR-8) Each chip and a search for a client, job, PO or cheque number return the same rows as the website's Payments page with the same filter.
- [ ] AC-7 (FR-9) Payment detail shows every field listed; the work order opens the phone screen; "Open on website" opens `/payments/<id>`.
- [ ] AC-8 (FR-10, FR-11) Cheque chips show counts that match the website; cards show the right status line; To deposit is oldest date first.
- [ ] AC-9 (FR-12) Each card offers exactly the moves allowed from its status; a move updates the card and the counts.
- [ ] AC-10 (FR-13, FR-22) Marking a cheque without a payment Cleared opens Record payment filled from the cheque; after Save the cheque shows the payment and no "Record payment" button.
- [ ] AC-11 (FR-14) Bounced and Returned ask first; for a cheque with a payment the question says the payment will be taken back.
- [ ] AC-12 (FR-15) Add cheque saves with valid fields; the job list shows only the chosen client's jobs; the new cheque appears under To deposit.
- [ ] AC-13 (FR-16, FR-26) A Today, search or bell item for a cheque opens Cheques with that cheque marked; payment and `/payments/new` links open the phone screens; expenses, suppliers, advances and bill pages still open the website.
- [ ] AC-14 (FR-17) Bills due lists only sent bills with money left, overdue first with "overdue N days", matching the website's Unpaid bills.
- [ ] AC-15 (FR-18, FR-23) "Got paid" on a bill (or Today's overdue bill) opens Record payment with that job, bill and the amount left.
- [ ] AC-16 (FR-19, FR-20) The bill list shows only sent bills of the chosen job; choosing a bill fills its amount; % buttons fill VAT, AIT and retention; "Reached you" equals amount − VAT − AIT − retention.
- [ ] AC-17 (FR-21) Save sends one request; on success Money, Today, the job and the bell refresh and "Payment saved" shows; on a server error the message shows and the form is kept.
- [ ] AC-18 (FR-24) Cash and bank shows the same total, balances and forecast as the website's Cash and bank page.
- [ ] AC-19 (section 4) Every new word appears in Bangla when Bangla is on; amounts use lakh grouping.
- [ ] AC-20 (section 4, 10) Every screen has loading, error with Retry and empty states; a failed Save offline keeps the form.
- [ ] AC-21 `npm run check` passes; pure helpers (status line text, net preview, cheque moves shown, overdue days) have tests in `__tests__/`.
- [ ] AC-22 (FR-21, section 8) Sending the same payment or cheque twice with the same key saves one record and both answers carry the same id; a request with no key is refused.

## 14. Dependencies and constraints

**Web-repo changes (before the phone can use the tab):**

1. Eleven new routes in section 7, the "Money (phase 4)" table in `docs/MOBILE_API.md`, and the
   cheque `NEXT` map exported from one shared place (for example `src/lib/cheques.ts`) so the route
   and `setChequeStatus` use the same list. Follow this repo's skill `mobile-api-change`
   (`.claude/skills/mobile-api-change`).
2. These go on a new web branch built on `mobile-api-sales` (PR #22), because the mobile API itself
   is only in open PRs #21 and #22, which need PR #20 (staging → main). Order: merge web #20, #21,
   #22, then the money routes PR, deploy, then the phone's Money PR.
3. The phone's Money work builds on the quotations and jobs code in mobile PR #3 (the work order
   screen it opens), so mobile PR #3 is merged first.

**Packages:** none new.

**Known issues touched:** M6 (Money placeholder) is closed by this; M1 (hand-copied types) grows
with the new types; M5 applies again (the screens need the new web routes deployed); M7 (no
offline) stays.

**Owner's decisions (2026-12-18, Logipi: "Use your suggestions"):**

- **Q1 Scope:** costs (expenses, supplier payments) and reports are not in this spec; they get their
  own spec later.
- **Q2 Changes and deletes:** changing or deleting a saved payment or cheque stays on the website;
  the phone shows "Open on website".
- **Q3 Duplicate protection:** yes, for `POST payments` and `POST cheques` (sections 7 and 8).

Facts not found and assumed (correct them if wrong): the 30-day line is admin only because the
website's forecast is on the admin-only Cash and bank page; "Received this month" counts the amount
settled (gross), as the website's Payments page tile does, with net shown in the list.
