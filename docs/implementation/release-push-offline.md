# Store release, push alerts and offline outbox: implementation log

Built 2026-12-31 on phone branch `release-push-offline` and web branch `mobile-push`, after the
owner said "Start building" for tasks T-1 to T-22 of
`docs/task-breakdown/release-push-offline-tasks.md`. Code review:
`docs/reviews/release-push-offline-code-review.md`. Not run on a phone.

| Task | Done |
| --- | --- |
| T-1, T-2 | web: `MobileDevice.language` (migration `20261231090000_mobile_device_language`); `PATCH devices/current` takes `language`, checks the Expo token |
| T-3, T-4 | web: `src/lib/push.ts`, `push-logic.ts`; `notify.ts` pushes new rows after the answer |
| T-5 | nothing to build: the website already makes "Quotation won" (spec FR-14 changed) |
| T-6, T-7 | web: `/privacy`, middleware; `docs/MOBILE_API.md` push and outbox notes |
| T-8 to T-14 | phone: packages; `src/offline/*`; the four forms; Waiting to send, Today line, More row, logout question |
| T-15 to T-19 | phone: packages; `src/push/*`; alerts screen, switch, taps; bell titles through `t()`; Bangla |
| T-20, T-21 | phone: `app.json` 1.0.0 with icon, splash, alert icon, plugins; `app.config.ts`; `eas.json`; `assets/`; knowledge base (`release.md`, `offline.md`, others), decisions M-ADR-006 and 007, known issues M7 to M10, status |
| T-22 | code review, this log |

## Phone PR description

## Summary
Phase 5 on the phone, apart from the store release itself. Phones get alerts for bell notices, keep the last data they loaded so the app opens and reads offline, and can save payments, cheques, costs and supplier payments with no network; those wait in "Waiting to send" and go to the website once the network is back, each once. The app also gets its icon, splash, version 1.0.0 and EAS build profiles for development, preview and Google Play builds.

## Motivation
The approved spec `docs/specifications/release-push-offline.md` (owner's answers Q1 to Q5): Expo push service, every bell notice, Android on Google Play first, these four forms offline, fingerprint and Google sign-in later.

## Implementation details
- **Alerts** (`src/push/`): a one-time "Get alerts on this phone?" screen asks the system only after "Turn on"; the Expo push token and the phone's language go to `PATCH devices/current`; "Alerts on this phone" switch in Notifications; tapping an alert marks it read and opens its record; Android channel "Alerts".
- **Saved data** (`src/offline/persist.ts`): TanStack Query's cache kept 7 days in the app's storage, cleared at sign-out; NetInfo feeds `onlineManager`; an offline bar on the tabs and forms; saves fail at once offline.
- **Outbox** (`src/offline/outbox*.ts`, `sender.ts`): one item at a time, oldest first, with the form's own Idempotency-Key; waits 30 s, 2 min, 10 min, then 30 min, and at once when the network comes back; refused items show the server's message and open in their form to fix.
- **Release**: `app.json` (owner's approval asked in this PR: version 1.0.0, icon, adaptive icon, splash, `expo-splash-screen` and `expo-notifications` plugins, `ITSAppUsesNonExemptEncryption: false`; name, id and scheme unchanged), `app.config.ts` (Firebase file from EAS), `eas.json`, `assets/` from the website's logo, `docs/knowledge-base/release.md`.
- **Packages**: `expo-notifications`, `expo-dev-client`, `expo-splash-screen`, `@react-native-community/netinfo`, `@tanstack/react-query-persist-client`, `@tanstack/query-async-storage-persister` (SDK 58 versions).

## Testing performed
- `npm test`: 8 suites, 40 tests pass, including new `__tests__/outbox.test.ts` and `__tests__/push.test.ts`.
- `npm run typecheck`: 10 errors, and `npm run lint`: 7 errors, the same as before this branch, in files it doesn't change.
- `npx expo config` resolves every plugin; with `GOOGLE_SERVICES_JSON` set it adds the Firebase file.
- Not done: no development build, no run on a phone or emulator, no push sent, no run against a live API.

## Breaking changes
None for users. Needs web branch `mobile-push` deployed (with `npm run db:deploy`) for the device language; without it `PATCH devices/current` still saves the token.

Merge order: phone PRs #5, #6, #3, #4 (and the `aidlc-phase-4` branch), #7, then this one (base `costs-reports`). After #6 merges, run `npm install` and commit the lockfile.

## Web PR description

## Summary
Phones get an alert for each new bell notice. When `notify.ts` makes a notice, it is also sent through Expo's push service to every phone its person is signed in on with alerts on, in that phone's language. Adds a public `/privacy` page that Google Play needs.

## Motivation
Phase 5 of the mobile app (`docs/specifications/release-push-offline.md` in the phone repo), answer Q1: Expo's push service.

## Implementation details
- `MobileDevice.language` (migration `20261231090000_mobile_device_language`); `PATCH devices/current` takes `{ pushToken, language }` and checks the Expo token format.
- `src/lib/push.ts` sends in groups of 100 with a 10-second limit and `EXPO_ACCESS_TOKEN` when set; `DeviceNotRegistered` clears the token; it never throws. Pure parts in `push-logic.ts`.
- `notify.ts` uses `createManyAndReturn` so only new rows alert (the morning job's repeats don't), and sends inside `after()` so saves answer first.
- `/privacy` (text for the owner to approve), allowed without login in `middleware.ts`.
- `docs/MOBILE_API.md`: push and outbox notes.

## Testing performed
- `npm run typecheck` and `next build` pass (with stand-in env values); `prisma validate` passes.
- A node script checked grouping, titles in Bangla and English, and token clearing.
- Not done: no push sent to a real phone; migration not run on a database.

## Breaking changes
None. Run `npm run db:deploy` after merging. Merge order: #22, #23, #25, then this one (base `mobile-api-costs`).
