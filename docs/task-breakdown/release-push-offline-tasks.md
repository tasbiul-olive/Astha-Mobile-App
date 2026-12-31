# Store release, push alerts and offline outbox: task breakdown

From the spec `docs/specifications/release-push-offline.md` (scope answers Q1–Q5: owner,
2026-12-24, "Go with all five"; review re-check: Approve). **Status: approved by the owner on
2026-12-31 ("Start building"); T-1 to T-22 built on 2026-12-31 (see
`docs/implementation/release-push-offline.md`).** No task starts until the owner approves this plan. That approval also covers the
packages named in T-8 and T-15 and the `app.json` changes in T-20 (CLAUDE.md rule 12); opening
pull requests and any store submission still need their own yes.

"Can start" says what a task waits on: **now** (code only), **accounts** (the owner's Expo,
Firebase or Google Play account), **address** (the live website address), or **merges** (the open
phase 1–4 PRs merged and the website deployed with `npm run db:deploy`).

## Phase A: website (branch from `mobile-api-costs`, web PR #25)

| # | Task | FRs | Files | Needs | Size | Can start | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-1 | Migration: `MobileDevice.language` (default `en`); `pushToken` comment says Expo push token | FR-8 | web `prisma/schema.prisma`, `prisma/migrations/…_mobile_device_language` | — | S | now | `prisma validate` passes |
| T-2 | `PATCH devices/current` also takes `language`; checks the Expo token format | FR-8, FR-9 | web `src/app/api/m/v1/devices/current/route.ts` | T-1 | S | now | `""` still turns alerts off; bad language becomes `en` |
| T-3 | Push sender: devices with a token, not revoked, not expired; title through `makeT(language)`; groups of 100 to Expo; 10 s timeout; `EXPO_ACCESS_TOKEN` when set; `DeviceNotRegistered` clears the token; never throws | FR-10, FR-16 | web `src/lib/push.ts` | T-1 | M | now | a script check of grouping and token clearing passes |
| T-4 | `notify.ts`: `createManyAndReturn` with `skipDuplicates`; push only new rows, inside `after()` | FR-10 | web `src/lib/notify.ts` | T-3 | S | now | a repeated dedupe key makes no second push |
| T-5 | "Quotation won" notice for the other admins | FR-14 | web `src/app/(app)/quotations/actions.ts` | T-4 | S | now | shows on the website's bell |
| T-6 | Public `/privacy` page (text for the owner to approve) | section 7 #5 | web `src/app/privacy/page.tsx`, `src/middleware.ts` | — | S | now | opens without login |
| T-7 | Contract: "Push alerts (phase 5)" part; first line says React Native | section 7 | web `docs/MOBILE_API.md` | T-2–T-5 | S | now | lists the device call and when alerts go |

Check: web `tsc` and `next build` pass.

## Phase B: phone offline (branch `release-push-offline`)

| # | Task | FRs | Files | Needs | Size | Can start | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-8 | Add `@react-native-community/netinfo`, `@tanstack/react-query-persist-client`, `@tanstack/query-async-storage-persister` with `npx expo install` | FR-17, FR-18 | `package.json`, lockfile | — | S | now | `npm ci` clean |
| T-9 | Online state: NetInfo feeds `onlineManager`; offline bar; "Needs the network" on server-only buttons | FR-18 | `src/offline/online.ts`, `src/ui/OfflineBar.tsx`, screens with such buttons | T-8 | M | now | bar shows with the network off |
| T-10 | Persisted cache: 7 days, cleared at logout and when another user logs in; the four forms' options get a 7-day `gcTime`; general options fetched in the background when Money opens | FR-17, FR-20 | `src/offline/persist.ts`, `src/api/query.ts`, `app/_layout.tsx`, the four option hooks | T-8 | M | now | app opens to the last data offline |
| T-11 | Outbox store (zustand, persisted, per user) and pure logic with tests: states, order, retry waits | FR-21, FR-22, FR-24 | `src/offline/outbox.ts`, `src/offline/outbox-logic.ts`, `__tests__/outbox.test.ts` | — | M | now | tests pass |
| T-12 | Outbox sender: one at a time, oldest first, the saved key; `refreshMoney`/`refreshCosts`; refused → "Couldn't send"; `signed_out` stops | FR-21, FR-22 | `src/offline/sender.ts`, `endpoints` | T-11 | M | now | each item is sent once |
| T-13 | The four forms save to the outbox when offline, keep the form's key, and open from saved options (date reset, existing pick rules, cheque rule) | FR-19, FR-20, FR-25 | `RecordPaymentScreen.tsx`, `ChequeFormScreen.tsx`, `AddCostScreen.tsx`, `PaySupplierScreen.tsx`, `money-logic.ts` | T-10, T-11 | L | now | each form saves offline |
| T-14 | Waiting to send screen, saved form screen, More row, Today line, the 3-day warning, logout warning | FR-23, FR-24 | `app/outbox.tsx`, `app/outbox/[id].tsx`, `src/features/outbox/*`, `MoreScreen.tsx`, `TodayScreen.tsx`, `src/auth/store.ts`, `app/_layout.tsx` (`Stack.Protected`) | T-12, T-13 | M | now | counts match; refused items can be fixed or deleted |

Check: `npm run check`.

## Phase C: phone push alerts (code now; tried on a phone in Phase E)

| # | Task | FRs | Files | Needs | Size | Can start | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-15 | Add `expo-notifications` and `expo-dev-client`; the Android "Alerts" channel | FR-13 | `package.json`, `src/push/channel.ts` | — | S | now | channel made at launch |
| T-16 | Alerts screen shown once after login; permission; push token; `endpoints.setDevice` with the language; sent again on login, language change and token change | FR-7, FR-8 | `app/alerts-intro.tsx`, `src/push/register.ts`, `src/api/index.ts`, `src/i18n/index.ts` | T-2, T-15 | M | now | the website's device row gets token and language |
| T-17 | Bell: "Alerts on this phone" switch with the phone-settings link; titles through `t()` | FR-9, FR-15 | `NotificationsScreen.tsx` | T-16 | S | now | off sends `""` |
| T-18 | Tap from closed, background and open app: mark read, `openHref`; banner and bell refresh while open | FR-11, FR-12 | `src/push/listeners.ts`, `app/_layout.tsx` | T-15 | M | now | right screen opens |
| T-19 | Bangla for every new word | section 4 | `src/i18n/bn.mobile.ts` | T-9–T-18 | S | now | no English left with Bangla on |

Check: `npm run check`.

## Phase D: release setup

| # | Task | FRs | Files | Needs | Size | Can start | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-20 | `app.config.ts` (adds `googleServicesFile` from `GOOGLE_SERVICES_JSON`); `eas.json` with development, preview and production profiles and remote build numbers; icon, adaptive icon, splash and notification icon from the website's logo; `app.json` version `1.0.0` and plugins | FR-1–FR-4 | `app.config.ts`, `eas.json`, `app.json`, `assets/` | — | M | now, but the EAS `projectId` waits on **accounts** and the build address on **address** | `npx expo config` shows the settings; no secret file in git |
| T-21 | Release page in the knowledge base; known issues M4, M7, M8; architecture note on the outbox as app state; development status | FR-5 | `docs/knowledge-base/release.md`, `known-issues.md`, `docs/decisions/architecture-decisions.md`, `docs/progress/development-status.md` | — | S | now | written |
| T-22 | Code review, implementation log and the two PR descriptions (PRs open only on the owner's yes) | all | `docs/reviews/release-push-offline-code-review.md`, `docs/implementation/release-push-offline.md` | A–D | S | now | review says Approve |

## Phase E: on real phones and in the store (waits on the owner)

| # | Task | FRs | Who | Needs | Can start | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| T-23 | Open an Expo account; then Claude links the EAS project (`projectId`, `owner`) | FR-2 | owner, then Claude | — | **accounts** | `eas whoami` works for the project |
| T-24 | Make a Firebase project under Astha's Google account; give `google-services.json` to EAS as a file variable and upload the push key to EAS; optional `EXPO_ACCESS_TOKEN` on Vercel | FR-4, FR-10 | owner, Claude guides | T-23 | **accounts** | EAS shows Android push credentials |
| T-25 | Merge the open PRs on both repos, deploy the website, run `npm run db:deploy` (phase 1–4 and this phase) | — | owner | A–D reviewed | **merges** | the live website answers the phone's calls |
| T-26 | Development build on a real Android phone: every tab of phases 1–4, then alerts and the outbox end to end | AC-4–AC-16 | Claude and owner | T-23, T-24, T-25 | **accounts, address, merges** | the acceptance criteria are ticked on the phone |
| T-27 | Preview APK, then production App Bundle from phone `main` | FR-1, FR-3 | Claude, on the owner's yes | T-26 | **address, merges** | the APK installs and reaches the live website |
| T-28 | Open the Google Play Console account; store listing (Claude drafts the English and Bangla text), screenshots, Data safety, content rating, privacy address, a test login for reviewers | FR-6 | owner, Claude drafts | T-6 deployed | **accounts** | the listing is ready for review |
| T-29 | Send the build to a Play testing track for admins (`eas submit`, only on the owner's yes); everyone after two weeks, and after Google's closed-test rule if the account is personal | FR-6 | owner decides, Claude runs | T-27, T-28 | **accounts** | admins install from Play |

## Requirements to tasks

| FR | Tasks |
| --- | --- |
| FR-1–FR-4 | T-20, T-23, T-24, T-27 |
| FR-5 | T-21 |
| FR-6 | T-28, T-29 |
| FR-7, FR-8 | T-1, T-2, T-16 |
| FR-9 | T-2, T-17 |
| FR-10 | T-3, T-4 |
| FR-11, FR-12 | T-18 |
| FR-13 | T-15 |
| FR-14 | T-5 |
| FR-15 | T-17 |
| FR-16 | T-3 (logout already clears the token) |
| FR-17, FR-18 | T-9, T-10 |
| FR-19, FR-20, FR-25 | T-13 |
| FR-21, FR-22 | T-11, T-12 |
| FR-23, FR-24 | T-11, T-14 |
