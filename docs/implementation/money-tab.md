# Money tab: implementation log

Built 2026-12-18 on branch `money-tab-build` after the owner said "Start building". No task breakdown was written; the spec's FR list was used.

## PR description

## Summary
The Money tab on the phone now works. It shows money received this month and money still to collect, then a list of payments, cheques or bills still due. From there you can record a payment ("Got paid"), add a cheque, move a cheque (deposited, cleared, bounced, returned), open a payment and, for admins, see Cash and bank.

## Motivation
The Money tab was a placeholder. This builds phase 4 from the approved spec `docs/specifications/money-tab.md` (approved by the owner on 2026-12-18). Costs and reports come in a later spec. Changing or deleting a payment stays on the website.

## Implementation details
- **API layer:** money types in `src/api/types.ts`, endpoints in `src/api/index.ts`, query keys and `refreshMoney()` in `src/api/query.ts`. `post()` in `src/api/client.ts` can now send extra headers, used for the `Idempotency-Key` on saving a payment or a cheque. Each form makes one key when it opens, so a repeated save is stored once.
- **Screens:** `src/features/money/`: `MoneyScreen` (tiles, admin-only 30-day line and bank button, Payments / Cheques / Bills due), `PaymentScreen` (read only, with "Open on website"), `RecordPaymentScreen`, `ChequeFormScreen`, `CashScreen` (admins only) and a shared `PickSheet`. Routes: `app/(tabs)/money.tsx`, `app/payments/new.tsx`, `app/payments/[id].tsx`, `app/cheques/new.tsx`, `app/cash.tsx`, all listed in `Stack.Protected`.
- **Rules from the server:** cheque move buttons come from the server's `next` list. Marking a cheque Cleared with no payment yet opens Record payment filled from the cheque. Bounced and Returned ask first. Figures, outlook and admin checks come from the server.
- **Links:** `src/lib/route-for.ts` maps `/payments`, `/payments/<id>`, `/payments/new?...`, `/cheques...` and `/accounts` (admins) to phone screens. `openHref` uses it. Other money pages still open the website.
- **Words:** VAT, AIT and retention labels and the % buttons (7.5/15, 3/5/7, 5/10) follow the website's payment form. New words have Bangla in `src/i18n/bn.mobile.ts`.

## Testing performed
- `npm test`: 5 suites, 19 tests pass. This includes the new `__tests__/money-tab.test.ts`, which covers the amount parsing, net preview, % of amount, pre-save checks, cheque status line, overdue days and `routeFor`.
- `npm run typecheck`: 10 errors, and `npm run lint`: 7 errors. All are in files this branch doesn't touch (`app/(tabs)/_layout.tsx`, `onRefresh` in Jobs, Quotes and Notifications, and set-state-in-effect in the bill, challan, quote editor and send screens). They come from newer package versions because the repo has no lockfile. Before this branch the counts were the same, so `npm run check` does not pass yet.
- Not done: no run on a device or simulator, and no screenshots. The web API side was type checked and built, not run against a database.

## Breaking changes
None. The Money tab replaces its placeholder.

## Risks and limitations
- Needs web PR #23 (`mobile-api-money`), which stacks on #22. Until #20 to #23 are merged and deployed, every Money screen shows an error.
- #23 adds one database table (`MobileRequest`) by migration.
- Record payment has no "discard changes?" prompt when leaving with typed values.
- Dates are typed as YYYY-MM-DD, as on the bill form; there is no date picker yet.

## Base branch
Stacks on `aidlc-phase-4` (the AI-DLC setup, no PR yet), which stacks on `phase-2-3` (PR #3). Merge #3, then `aidlc-phase-4`, then this.

## Related documents
- Spec: `docs/specifications/money-tab.md`
- Spec review: `docs/reviews/money-tab-spec-review.md`
- Task breakdown and code review: not written for this feature.
- Web dependency: tasbiul-olive/astha-finance-management#23 (on top of #22)
