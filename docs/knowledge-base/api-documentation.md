# Using the API (mobile)

Status: 2026-12-18. The contract is the web repo's `docs/MOBILE_API.md`; this file describes how
the app calls it. When the two disagree, the contract and the web code win, and this app is fixed.

## The client (`src/api/client.ts`)

- Base: `${EXPO_PUBLIC_API_URL}/api/m/v1`.
- Adds `Authorization: Bearer <accessToken>`.
- On `token_expired` it refreshes once (a single shared refresh for parallel calls) and retries;
  if refresh fails it signs the phone out (`onSignedOut`).
- Errors become `ApiError` with the server's `code` and `message`; network failure is `offline`.
- React Query retries only `offline` and `server_error`, at most twice.

## Endpoints (`endpoints` in `src/api/index.ts`)

| Function | Call | Used by |
| --- | --- | --- |
| `login`, `logout` | `POST auth/login`, `POST auth/logout` | `src/auth/store.ts` |
| `me` | `GET me` | More |
| `today` | `GET today` | Today |
| `notifications`, `markRead` | `GET notifications`, `POST notifications/read` | Bell |
| `search` | `GET search?q=` | Search |
| `setDevice` | `PATCH devices/current` `{ pushToken, language }` | the alerts switch and `src/push/register.ts` |
| `quotesByClient`, `quotes`, `quote` | `GET quotations/by-client`, `GET quotations`, `GET quotations/:id` | Quotes |
| `quoteOptions`, `createQuote`, `updateQuote` | `GET quotations/options`, `POST quotations`, `PUT quotations/:id` | Quote editor |
| `setQuoteStatus`, `decideApproval`, `copyQuote` | `POST quotations/:id/status`, `…/approval` (admin), `…/copy` | Quote detail |
| `sendQuote`, `emailQuote` | `POST quotations/:id/send`, `…/email` | Send sheet |
| `products`, `paperPrices` | `GET products`, `GET paper-prices` (admin) | Catalog and cost sheets |
| `jobs`, `job`, `saveSteps`, `setJobStatus` | `GET work-orders`, `GET work-orders/:id`, `PUT …/steps`, `POST …/status` | Jobs |
| `challanDraft`, `saveChallan` | `GET work-orders/:id/challan-draft`, `POST challans` | New challan |
| `billDraft`, `saveBill`, `setBillStatus`, `sendBill` | `GET …/bill-draft`, `POST bills`, `POST bills/:id/status`, `POST bills/:id/send` | New bill |
| `money`, `payments`, `payment`, `paymentOptions`, `savePayment` | `GET money`, `GET payments`, `GET payments/:id`, `GET payments/options`, `POST payments` (key) | Money tab, Record payment |
| `billsDue`, `cheques`, `chequeOptions`, `saveCheque`, `setChequeStatus`, `accounts` | `GET bills/due`, `GET cheques`, `GET cheques/options`, `POST cheques` (key), `POST cheques/:id/status`, `GET accounts` (admin) | Money tab, Add cheque, Cash and bank |
| `costs`, `expenses`, `expense` | `GET costs`, `GET expenses`, `GET expenses/:id` (admin) | Money tab Costs view, Expense |
| `expenseOptions`, `saveExpense` | `GET expenses/options`, `POST expenses` (key) (admin) | Add a cost |
| `payOptions`, `paySupplier` | `GET expenses/pay-options`, `POST expenses/pay` (key) (admin) | Pay a supplier |
| `suppliers`, `supplier`, `saveSupplier` | `GET suppliers`, `GET suppliers/:id`, `POST suppliers` (key) (admin) | Suppliers, Supplier, New supplier |
| `report` | `GET reports?year=&fy=1` (admin) | Reports |

Answer shapes are copied by hand into `src/api/types.ts` (known issue M1).

## Cache keys and refreshing

Keys live in `qk` (`src/api/query.ts`). After a quotation or job write, `refreshSales()`
invalidates the lists, details and Today. After a payment or cheque, `refreshMoney()`; after a
cost, supplier payment or new supplier, `refreshCosts()` (costs, reports, money, jobs and Today).
Creates send an `Idempotency-Key` made once per open form (`newRequestKey()`). `openHref()` (`src/lib/open-href.ts`) turns the web
`href`s found in Today, search and the bell into phone screens, and opens the website
(`open-web.ts`) for pages the app does not have yet; `routeFor()` decides, and sends costs,
suppliers and reports links to the phone for admins only.

## Changing a call

1. Change the web route and `docs/MOBILE_API.md` first (web repo).
2. Update `types.ts`, `endpoints` and the screens here in a matching pull request.
3. Costs and admin-only fields come from the server only for admins; the app must not compute
   or show them for staff.
