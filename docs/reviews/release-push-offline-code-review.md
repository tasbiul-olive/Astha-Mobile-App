# Code review: store release, push alerts and offline outbox

- **Reviewed:** phone branch `release-push-offline`, web branch `mobile-push` (2026-12-31)
- **Against:** `docs/specifications/release-push-offline.md` (approved 2026-12-31) and `CLAUDE.md`
- **Verdict:** Approve, with the limits below. Nothing has run on a phone yet (known issue M9).

## Checked

- **Website:** a failing push never stops a save (`sendPush` catches everything; `notify.ts` sends
  inside `after()`, so the answer goes first). Only rows really made are pushed
  (`createManyAndReturn` with `skipDuplicates`), so the morning job's repeated notices don't alert
  twice. Devices are filtered as the session check does (token set, not revoked, refresh not
  expired). `DeviceNotRegistered` clears the token. No new web package; `EXPO_ACCESS_TOKEN` is
  read on the server only. `/privacy` is public through the middleware matcher and shows no
  business data. Type check and `next build` pass.
- **Server decides:** the phone sends the outbox's saved body unchanged with the form's own
  Idempotency-Key; the server's checks run when it arrives. Offline form filling uses only the
  forms' existing pick rules (`pickJob`, `pickBill`, `pickSupplier`) and moves an old date to today.
  A payment from a cheque, and a payment for an expense with no supplier, need their own saved
  options, because linking them is the website's work.
- **One at a time:** the sender never sends two items together (the server's `onlyOnce` can run two
  copies that arrive at once); an item left "sending" when the app closed goes again with its key.
- **Users kept apart:** items carry `userId` and are shown and sent only for that login; logout
  asks before deleting them; saved data is cleared at sign-out and when another user logs in.
- **Alerts:** the system is asked only after the app's own screen; a tapped alert opens only a
  website path (`noticeOf`); every new signed-in route (`outbox`, `alerts-intro`) is inside
  `Stack.Protected`; bell titles go through `t()`.
- **Secrets:** no `google-services.json`, keystore or key is committed; `app.config.ts` reads the
  Firebase file from the EAS environment only.
- **Words:** 41 new phone words have Bangla (`bn.mobile.ts`); alert titles use the website's
  `bn.ts` on the server.
- **Checks:** jest 8 suites, 40 tests pass (15 new in `outbox.test.ts` and `push.test.ts`);
  `tsc` 10 errors and lint 7 errors, the same as before this branch, in files it doesn't change
  (fixed by phone PR #5); `npx expo config` resolves every plugin.

## Fixed during review

| # | Level | Finding | Fix |
| --- | --- | --- | --- |
| 1 | Medium | Logging out left the saved copy of the data on the phone until the next throttled save (up to a second). | `markSignedOut` also calls `persister.removeClient()`. |
| 2 | Low | Today's waiting line read the clock during render (lint `react-compiler`). | The time is taken once when Today opens. |
| 3 | Low | `Notifications.AndroidImportance` tripped lint's namespace check. | Named import. |
| 4 | Low | Mutations would have waited silently offline once NetInfo fed `onlineManager`. | `mutations.networkMode: "always"`. |

## Left open

| # | Level | Item |
| --- | --- | --- |
| 1 | High until done | Never run on a phone: push, saved data and the outbox need a development build on a real Android phone (task T-26). |
| 2 | Low | The outbox sends only while the app is open (spec: no background sending). |
| 3 | Low | Saved data (admins' figures too) is in the app's private storage, not the keychain, until logout. Fingerprint lock comes later. |
| 4 | Low | Alert bodies are the bell's body text; a few fixed words in them (for example "payment taken back") stay English. |
| 5 | Low | No lockfile on this branch; `react-dom@19.3.0` (phone PR #6) is needed for a plain `npm install` (known issue M10). |
| 6 | Suggestion | Expo's later push receipts are not read; the morning job could read them. |
