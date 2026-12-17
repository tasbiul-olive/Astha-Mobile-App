# Spec review: Money tab

- **Spec:** `docs/specifications/money-tab.md` (Draft, 2026-12-17)
- **Reviewer / date:** Claude (specification review agent), 2026-12-17
- **Checked against:** web repo `staging` (`src/app/(app)/{payments,cheques,accounts}`,
  `src/lib/{accounts,today,money,work-order}.ts`, `prisma/schema.prisma`), web branch
  `mobile-api-sales` (`src/lib/mobile/auth.ts`, `src/app/api/m/v1/today/route.ts`), mobile
  `src/api/{types,query}.ts`, `CLAUDE.md` and the knowledge base.

## Summary
The spec is complete: all 14 sections are filled, every FR has an AC, and every API call names the
web code it reuses. All money logic stays on the server, staff/admin rules match the website's
actions, and no new package or database change is needed. One open question changes scope (Q1), so
the spec can't be approved until the owner answers it.

## Checks
| Check | Result |
|---|---|
| Template sections 1–14 filled | Yes |
| Every FR covered by an AC | Yes (FR-1–17 → AC-1–13) |
| API calls checked in web code | Yes; all new; web files exist as named |
| Admin-only data decided by the server | Yes (FR-1, FR-4, FR-14, FR-15, section 11) |
| Payment rules match `savePayment` | Yes: gross > 0, deductions ≥ 0, net ≥ 0, bill must be sent, no over-payment, staff can't change a saved payment |
| Cheque moves match `setChequeStatus` | Yes: same move table; payment-linked cheque only to Bounced, admin only |
| Architecture (thin routes, React Query, `t()`, `Stack.Protected`) | Yes |
| Expo SDK 58 managed, no native module | Yes |
| `npm run check` | Not run (docs only) |

## Findings

### Blocking
- **B-1 (section 14, Q1): scope is open.** The knowledge base's phase 4 lists costs and reports; the
  spec covers payments, cheques, bills due and cash and bank. Costs (expenses, supplier payments) and
  reports are admin-only web pages with their own forms. The owner needs to say whether they are in
  this spec or a later one. *Proposed fix:* keep them out and name a later "money-costs" spec, unless
  the owner wants them now.

### Should fix
- **S-1 (FR-11, section 7): the move table is not shared.** `NEXT` in `cheques/actions.ts` is a
  private constant. *Fix:* the web change should move it to `src/lib` and export it, so
  `GET cheques` sends `nextStatuses` from the same table the action checks.
- **S-2 (FR-12): match the website's flow after "Cleared".** On the web, marking a cheque Cleared
  with no payment goes straight to Record payment. *Fix:* say the phone does the same after the
  Cleared move, and keeps the button for later.
- **S-3 (section 7): list queries live in page files.** Payments and cheques lists are queried inside
  `page.tsx`, not in shared loaders. *Fix:* the web change moves each into a `data.ts` function used
  by both the page and the route, so the phone and web can't drift.
- **S-4 (section 12, Q3): a second advance on a double tap.** Disabling Save covers the common case,
  but a retry after a lost answer would save twice. *Fix:* the owner decides; the cheapest option is
  an optional `Idempotency-Key` header on `POST payments` now.

### Suggestions
- **G-1:** Deleting a cheque (the person who added it, or an admin) is on the web but not in the
  spec. Add it as out of scope, or as an FR.
- **G-2 (FR-5):** Add a method filter (cash, cheque, bank) to the payments list; the web page has
  filters the phone could reuse.
- **G-3 (Q5):** Compare with the design canvas before task breakdown, not during the build, so the
  task list includes any screen the canvas has and the spec does not.

## Author's response (same day)
S-1, S-2 and S-3 are folded into the spec (FR-12 and the section 7 table). B-1 and S-4 wait for
the owner, with Q2, Q4 and Q5.

## Verdict
**Changes needed.** Answer Q1 (scope). Q2 to Q4 can be answered at the same time. With those answers
folded in, the spec can go to the owner for approval and then to task breakdown.
