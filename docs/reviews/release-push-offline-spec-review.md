# Spec review: Store release, push alerts and offline outbox

- **Spec:** `docs/specifications/release-push-offline.md` (In review, 2026-12-23)
- **Reviewer / date:** Claude (specification-review-agent), 2026-12-23
- **Checked against:** web branch `mobile-api-costs` (PR #25, `404829e`): `prisma/schema.prisma`
  (`MobileDevice`, `Notification`, `MobileRequest`), `lib/notify.ts`, `lib/today.ts`
  (`makeDailyNotices`), `api/cron/morning/route.ts`, `api/m/v1/devices/current/route.ts`,
  `api/m/v1/notifications/*`, `lib/mobile/auth.ts` (`mobileLogout`), `lib/mobile/idempotent.ts`,
  `payments/data.ts` (`newPaymentDraft`), `quotations/actions.ts`, `cheques/actions.ts`,
  `payments/actions.ts`, `lib/i18n/*`, `middleware.ts`, `vercel.json`, `public/brand`,
  `docs/MOBILE_API.md`; mobile branch `costs-reports` (`127e6fe`): `app.json`, `package.json`,
  `.gitignore`, `.env.example`, `app/_layout.tsx`, `src/api/query.ts`, `src/api/client.ts`,
  `src/auth/store.ts`, `src/i18n/index.ts`, `NotificationsScreen.tsx`, `RecordPaymentScreen.tsx`,
  `costs-logic.ts`, `money-logic.ts`, `route-for.ts`; the plan doc.

## Summary

Every template section is filled, every FR has an AC, and every server change is marked with its
web file. The website already has most of what push needs (`MobileDevice.pushToken`,
`PATCH devices/current`, logout clearing the token, dedupe keys on daily notices) but no sender;
the outbox can reuse the `Idempotency-Key` that all four forms already send. Six findings were
fixed in the spec on the same branch. Five owner questions remain and they change scope, so the
verdict is Changes needed until the owner answers.

## Findings

| # | Level | Section | Finding | Fix (done in the spec) |
| --- | --- | --- | --- | --- |
| 1 | Blocking | FR-2, FR-4 | `google-services.json` is in `.gitignore` and was to come from an EAS file variable, but `app.json` is plain JSON and can't read an environment variable, so the build would have no Firebase file and Android push would not work. | A small `app.config.ts` reads `app.json` and adds only `android.googleServicesFile` from `GOOGLE_SERVICES_JSON`. |
| 2 | Should fix | FR-20 | The website fills the payment draft's date with the day the options were loaded (`newPaymentDraft`: `todayISO()`), so a form opened offline from options saved yesterday would default to yesterday. | The phone sets the date to today when the saved draft's date is older. |
| 3 | Should fix | FR-20 | With only the general options, the spec didn't say how the job or bill passed in gets chosen; the website's draft does that on the server. A cheque's payment ties itself to the cheque on the server only. | The form uses its existing `pickJob`/`pickBill` rules (no new rules); a payment from a cheque needs that cheque's own saved options, otherwise "Open this once with the network first." |
| 4 | Should fix | 7 (app side), FR-17 | The four forms' options use `gcTime: 0`, so nothing would be saved for offline use; persisted queries also need `gcTime` at least as long as the cache's age limit. | Options keep `staleTime: 0` but get the 7-day `gcTime`; the general options are fetched in the background when the Money tab opens online. |
| 5 | Should fix | FR-19, 10 | The app reports `offline` when `fetch` throws, which can happen after the server saved the record (answer lost). A new key for the outbox would then save it twice. | The outbox keeps the form's own request key, and the spec says why. |
| 6 | Should fix | 12 vs FR-24 | One edge case said another user's login clears the first user's outbox, while FR-24 keeps it for that user. | The edge case now keeps the items hidden and sends them only if the first user logs in again. |
| 7 | Suggestion | 7 #2 | Expo's push service reports some failures later, in "receipts", not in the first answer. Reading receipts needs a second call some minutes later. | Kept out: first-answer errors are handled; receipts could be read by the morning job later. |
| 8 | Suggestion | 1 | Phones that never update will meet API changes. A "minimum app version" in `GET me` with an "Update the app" screen would help once the app is in the store. | Left for a later spec; the API is versioned `v1`, which covers this phase. |

Checked and found right (no change): `MobileDevice.pushToken` exists and `PATCH devices/current`
treats `""` as off and moves a token away from other logins; `mobileLogout` clears the token; the
session check refuses revoked, expired or old-version devices, so the sender's filter matches it;
`notify.ts` uses `createMany` with `skipDuplicates` and per-user dedupe keys, so
`createManyAndReturn` (Prisma 6.16 on PostgreSQL) is what tells which rows are new; Next 15.5 has
`after()` for route handlers and server actions; every notice title is a fixed English text that
`bn.ts` already has, including "Quotation won"; the phone bell shows titles without `t()` today
(FR-15); the phone's notice icons already list `won`; `routeFor` opens `/cheques?highlight=` on
the phone; no "won" notice exists on the website (FR-14 is new behaviour, so it is Q2) *(wrong: corrected 2026-12-31, the website already makes a "Quotation won" notice for everyone but the person who marked it; see the spec's FR-14)*; notes have
no mobile route or phone screen (Q4); `onlyOnce` keeps keys 7 days and can run two copies sent at
the same moment, so the outbox sends one at a time; the general payment, cheque, cost and pay
options list every open job, client, supplier and account; the website has no `/privacy` page and
its `middleware.ts` matcher would need it added; `public/brand` has `astha-logo.svg` and
`icon-512.png`; no store account, EAS project or Firebase project exists in either repo; Expo Go on
Android can't receive push since SDK 53, so a development build is needed (FR-1); the app has no
sign-up, so store rules on deleting accounts made in the app don't apply, but the owner still
answers Google's data questions.

## Open questions that change scope (owner)

- **Q1 How alerts are sent:** suggested Expo's push service.
- **Q2 Which alerts:** suggested every bell notice, plus a new "Quotation won" notice for admins.
- **Q3 Which store and who first:** suggested Android on Google Play, admins first on a testing
  track for two weeks.
- **Q4 What saves offline:** suggested payments, cheques, costs and supplier payments; notes later.
- **Q5 Fingerprint lock and Google sign-in:** suggested later, fingerprint first.

## Re-check (2026-12-24)

The owner answered "Go with all five" (2026-12-24): the suggested answer for Q1–Q5. The spec now
records each answer in section 14 and drops the "if Q1 / if Q2" conditions in FR-14, section 7
(#1, #4), section 8 and section 14. Checked again: every FR still has an AC; FR-14 ("Quotation
won") is now in scope and covered by AC-10; Q4 leaves notes out, which matches the routes that
exist; Q3 keeps the iPhone release out, so the Apple account is not needed for this phase. No new
findings.

## Verdict (2026-12-23, kept for the record)

**Changes needed**: no findings left in the spec; the owner's answers to Q1–Q5 decide the scope,
and the accounts in section 14 have to exist before the first build. Once they answer and the spec
is updated, this review is checked again, and the owner's approval is still needed before the task
breakdown.

## Verdict (re-check, 2026-12-24)

**Approve**: no findings and no open scope questions. The owner's approval of the spec and of the
task breakdown (`docs/task-breakdown/release-push-offline-tasks.md`) is still needed before any
building, as `CLAUDE.md` says.
