# Spec review: Money tab

- **Spec:** `docs/specifications/money-tab.md` (Draft, 2026-12-18)
- **Reviewer / date:** Claude (specification-review-agent), 2026-12-18
- **Checked against:** web branch `mobile-api-sales` (PR #22, `4fe9c03`): `payments/actions.ts`,
  `payments/page.tsx`, `payments/data.ts`, `cheques/actions.ts`, `cheques/page.tsx`,
  `lib/today.ts`, `lib/accounts.ts`, `lib/mobile/sales.ts`, `api/m/v1/today/route.ts`,
  `docs/MOBILE_API.md`; mobile branch `aidlc-phase-4`.

## Summary

The spec is complete: every template section is filled, every FR has an AC, and every call is
marked **new, web-repo change needed** with the web code it is built from. No money route exists
in the mobile API today, which the spec says plainly. Admin-only figures (outlook, Cash and bank)
are left out by the server. Five findings below were fixed in the spec in the same branch; three
owner questions remain and they change scope.

## Findings

| # | Level | Section | Finding | Fix (done in the spec) |
| --- | --- | --- | --- | --- |
| 1 | Should fix | 9, FR-19 | The spec made a bill required for a Bill payment. The website's `savePayment` takes a Bill payment with no bill (`invoiceId` defaults to ""), checking it against what is due on the work order's sent bills. The phone must not add a rule the server doesn't have. | Bill is now optional, with "Any sent bill on this job" as the first choice; the oldest unpaid bill is still picked first. |
| 2 | Should fix | FR-12, 7 (#7) | Cheque cards offered every move from the status map. A cheque with a payment can only go to Bounced, and only for an admin (`setChequeStatus`), so staff would see buttons that always fail. | `next` in `GET cheques` is now worked out by the server for this user and this cheque (status map, payment link, role); the phone shows only those. |
| 3 | Should fix | FR-11 | "Others newest first" was wrong: the website sorts the other tabs by the date on the cheque, latest first. | Wording now says "by the date on the cheque, latest first". |
| 4 | Should fix | 12 | The quoted edge-case message did not match the web text. | Now quotes the web pattern "A cheque that is cleared can't be marked deposited." and the payment-link messages from `setChequeStatus`. |
| 5 | Should fix | 14 | "Follow the web skill `mobile-api-change`": that skill lives in this mobile repo (`.claude/skills/mobile-api-change`), not the web repo. | Now names it as this repo's skill. |
| 6 | Suggestion | FR-8, 7 (#2) | The website's Payments page also filters by method and date range. | `GET payments` takes `method`, `from`, `to` too; the phone shows type chips and search in this version, other filters later. |
| 7 | Suggestion | 6 | A new segmented control is not needed. | Kept: three `Chip`s. |

Checked and found right (no change): the `savePayment` fields and checks (net ≥ 0, sent bill only,
can't pay more than due, cheque same client and same net, admin-only edits); `saveCheque` and the
job-belongs-to-client check; the status map in `cheques/actions.ts`; `openBills()` and
`overdueFrom()` (due date or bill date + 30 days); `loadBook()` and `forecast()` being admin data
(they use supplier payables; web `/accounts` is admin only); the cursor paging pattern of
`quotationList`; `today/route.ts` links (`/cheques?highlight=`, `/payments/new?...`); "This month"
on the website = payments dated from the 1st (`monthStart` in `payments/page.tsx`); `parseAmount`
in web `lib/money.ts`; Asia/Dhaka dates in web `lib/dates.ts`; Expo SDK 58: no new packages or
native code; screens follow `Stack.Protected`, React Query, `t()`.

## Open questions that change scope (owner)

- **Q1** Costs (expenses, supplier payments) and reports: in this tab now, or a later spec?
- **Q2** Changing or deleting saved payments and cheques on the phone, or website only for now?
- **Q3** Duplicate protection for `POST payments` and `POST cheques` (one small web table and
  migration)?

## Verdict

**Changes needed:** all findings are fixed in the spec; only the owner's answers to Q1–Q3 are
left. When the owner answers, the spec is updated to match and can be approved without another
full review, unless an answer adds costs or reports (Q1), which would need their own sections and a
new review.

## Re-check after the owner's answers (2026-12-18)

The owner chose the suggested answers. The spec now keeps costs and reports out (Q1), keeps edits
and deletes on the website (Q2), and adds duplicate protection: an `Idempotency-Key` header on
`POST payments` and `POST cheques`, one new web table (section 8), FR-21 and AC-22. No answer added
scope, so no full review is needed. No Blocking findings and no open questions are left.

**Approve** (from review; the owner's approval of the spec is still needed before building).
