# Feature spec: Store release, push alerts and offline outbox

- **File:** `docs/specifications/release-push-offline.md` (review:
  `docs/reviews/release-push-offline-spec-review.md`, branch: `release-push-offline`)
- **Status:** Changed after approval (2026-12-31, while building): FR-14 (the website already
  makes a "Quotation won" notice, for everyone but the person who marked it, so no new notice was
  added and alerts send that one); FR-18 (no pre-check on every server-only button: offline they
  show the existing "No connection" message, and `Loading` explains offline waits); routes (a
  refused item opens in its own form's route with `?outboxId=`, so there is no `app/outbox/[id].tsx`).
- **Author / date:** Claude (specification-agent), 2026-12-23
- **Approved by / date:** owner, 2026-12-31 ("Start building", for the 22 tasks of the task breakdown;
  scope answers 2026-12-24, "Go with all five")
- **Mobile phase:** 5. The README plan lists phase 5 as "Store release (EAS Build), push alerts,
  offline outbox"; `docs/progress/development-status.md` lists it as not started.
- **Original request:** "Write the phase 5 spec" (owner, 2026-12-23). The plan doc says: "Push. When
  the existing notify.ts makes a bell notice, it also sends a phone push through Firebase Cloud
  Messaging, using the device tokens above"; "Offline (phase 5): TanStack Query keeps the last data
  on the phone; notes, payments and cheques saved offline wait in an outbox with idempotency keys";
  push alerts for "Payment recorded, quotation won, cheque bounced, delivery due, approval waiting,
  follow-up due"; and, under decisions, "Android first", "Open the Play account in Astha's name
  now", "Create [the Firebase project] under Astha's Google account", "Admins first for two weeks,
  then staff".

Written from: mobile branch `costs-reports` (phone PR #7, commit `127e6fe`), web branch
`mobile-api-costs` (web PR #25, commit `404829e`). Where this spec says "the website", it means the
web code on that branch.

## 1. Feature overview

Phases 1 to 4 give the phone every screen it needs, but it still has three gaps:

1. **It can't be installed.** There is no store build. The app has only been type-checked and
   unit-tested; it has never run on a phone (known issue M4). Push alerts can't even be tried in
   Expo Go on Android since SDK 53, so a real build is needed for testing too.
2. **It never speaks first.** The website already makes bell notices (`src/lib/notify.ts`): a
   payment recorded, a cheque bounced, a quotation waiting for approval or answered, a follow-up
   due, a delivery due or late, a bill overdue, a cheque ready to deposit. The phone shows them only
   when someone opens the bell. The website already has a place for a phone's push token
   (`MobileDevice.pushToken`, `PATCH devices/current`) but nothing sends to it.
3. **It needs the network for everything** (known issue M7). A payment taken at a client's office
   with weak signal can't be saved.

This phase adds:

- **Store release:** EAS Build profiles, the app's icon, splash and version, a development build
  for testing on real phones, and a Google Play release (Q3), with the website address built in.
- **Push alerts:** every bell notice the user gets also arrives as a phone alert (Q2), in the
  phone's language, and a tap opens the record on the phone. One switch per phone turns alerts on
  or off.
- **Offline:** the phone keeps the last data it loaded, shows it when there is no network, and
  saves new payments, cheques, costs and supplier payments (Q4) to an outbox that sends them when
  the network is back, each once.

Who uses it: everyone. Staff get the alerts the website already makes for them (follow-ups,
deliveries, approval answers); admins get theirs. The outbox forms keep their roles: costs and
supplier payments stay admin only.

**Not in this version** (owner's answers Q3–Q5): fingerprint lock, Google sign-in, the iPhone App Store
release (Q3), photos and notes (a later "Notes and photos" spec), changing or deleting records
offline, cheque status moves offline, and alerts sent while the app is closed for anything other
than bell notices.

## 2. Business requirements

- The owner and staff should hear about money and deadlines when they happen, not when they next
  open the bell: a bounced cheque, a payment recorded by staff, an approval waiting, a delivery due.
- Payments and costs happen away from the desk, often where the signal is weak. Saving them on the
  spot, and having them reach the website by themselves later, keeps the books right on the same
  day.
- The team should install the app from Google Play like any other app, and get updates the same
  way.

Success looks like: the app is on the Play Store (admins first), alerts arrive within a minute of
the bell notice, tapping one opens the right screen, and nothing saved offline is lost or saved
twice.

## 3. Functional requirements

Store release and builds:

- **FR-1** The repo has an `eas.json` with three profiles: `development` (a development build for
  testing on real phones, internal), `preview` (an installable Android APK pointing at the live
  website, shared by link for testing) and `production` (an Android App Bundle for Google Play).
  Each profile sets `EXPO_PUBLIC_API_URL`; `preview` and `production` use the live website
  address (known issue M8).
- **FR-2** `app.json` gets, with the owner's approval (CLAUDE.md rule 12): version `1.0.0`, the
  Astha icon and Android adaptive icon (from the website's `public/brand` logo), a splash screen in
  Astha green, the EAS `projectId` and `owner`, the `expo-notifications` plugin with its small
  icon and colour. A small `app.config.ts` reads `app.json` and adds only
  `android.googleServicesFile` from the EAS file variable (FR-4), because plain `app.json` can't
  read an environment variable. The app name ("Astha"), scheme and
  package id `com.astha.businessmanager` stay as they are unless the owner changes them (section 14).
- **FR-3** Build numbers are kept by EAS (`appVersionSource: "remote"`, `autoIncrement` on
  `production`), so no one edits `versionCode` by hand.
- **FR-4** Secret or account files never go in the repo: `google-services.json` is given to EAS
  as a file environment variable (`GOOGLE_SERVICES_JSON`), read by `app.config.ts`; signing keys
  are made and kept by EAS (Play App Signing).
- **FR-5** `docs/knowledge-base` gets a "Release" page: how to make each build, how to send a
  build to Play's testing track, who may press Submit (the owner), and what to check before a
  release (`npm run check`, a test on a real Android phone, the website deployed first).
- **FR-6** The first Play release goes to a testing track for admins only (Q3), then to everyone
  once the owner says so.

Push alerts:

- **FR-7** After the first login on a phone, the app shows its own short screen once: "Get alerts
  on this phone?" with "Turn on" and "Not now". "Turn on" asks the system permission (Android 13
  and later ask; older Android allow by default). The app never asks the system at launch before
  this screen.
- **FR-8** With permission, the app gets its push token and sends it to `PATCH devices/current`
  with the phone's chosen language (`en` or `bn`). It sends again when the token changes, when the
  user switches language, and after each login.
- **FR-9** The Notifications screen has a switch "Alerts on this phone". Off sends
  `pushToken: ""` (the website already treats that as off); on runs FR-7/FR-8 again. If the system
  permission was refused, the switch explains that it is off in the phone's settings and offers to
  open them.
- **FR-10** When the website makes a bell notice for a user, every phone that user is signed in
  on with alerts on gets an alert with the notice's title (in that phone's language) and body.
  A notice that already existed (same dedupe key, for example the daily "Bill overdue") does not
  alert again.
- **FR-11** Tapping an alert opens the app (from closed, background or foreground), marks that
  notice read, and opens its record the same way a tap in the bell does (`openHref`): the phone's
  own screen when there is one, the website otherwise.
- **FR-12** An alert that arrives while the app is open shows as a banner at the top, and the bell
  count and list refresh.
- **FR-13** Android puts the alerts in one notification channel, "Alerts" (Bangla name when the
  app is in Bangla), so the user can change its sound in the phone's settings.
- **FR-14** (Q2) When a quotation is marked Won, the phones get the "Quotation won" alert. *Changed
  after approval:* the website already makes this bell notice (`setQuotationStatus`, kind `won`)
  for every active user except the person who marked it, opening the quotation, so it is sent as
  it is; nothing new was added.
- **FR-15** The bell list shows each notice's title through `t()`, so it is in Bangla when the app
  is (the titles are fixed English words that the website's `bn.ts` already has).
- **FR-16** Logging out stops alerts on that phone (the website already clears the token on
  `auth/logout`). A phone signed out by a password change or by a stolen refresh token gets no
  alerts either.

Offline:

- **FR-17** The app keeps the last data each screen loaded on the phone (TanStack Query's
  persisted cache), for up to 7 days, and shows it at launch and when there is no network. Logging
  out or logging in as someone else deletes it.
- **FR-18** When the phone is offline, a thin bar at the top of the screen says "Offline: showing
  what was loaded at {time}". *Changed after approval:* buttons that need the server (send,
  approve, status moves, quotation and bill saves) show the existing "No connection" message when
  pressed offline, rather than a check on each button; a screen with nothing saved says "This
  hasn't been loaded on this phone yet" instead of spinning.
- **FR-19** Four forms save offline (Q4): Record payment, Add cheque, Add a cost and Pay a supplier.
  When Save fails because there is no network (or the network is known to be off), the app asks
  "No network. Save it to send later?" and, on yes, puts the form, the form's own request key and
  the time into the outbox. Keeping the form's key matters: a Save whose answer was lost after it
  reached the server is then not saved twice when the outbox sends it and goes back with "Saved on this phone. It will be sent when you're online."
- **FR-20** Offline forms use the options they last loaded. Record payment and Add a cost use the
  options saved for the same job or bill when there are any, otherwise the general ones (jobs,
  bills, suppliers, accounts) saved the last time the Money tab or the form was open online. With
  the general options, the job, bill or supplier passed in is chosen with the form's own existing
  pick rules (Record payment's `pickJob`/`pickBill`: the oldest bill with money left and its
  balance), never new rules. The date is set to today on the phone when the saved draft's date is
  older. A payment opened from a cheque needs that cheque's own saved options, because tying the
  payment to the cheque is the website's logic; otherwise, and with no saved options at all, the
  form shows "Open this once with the network first."
- **FR-21** When the network is back and the app is open, the outbox sends its items one at a
  time, oldest first, each with the request key it was saved with. On success the item leaves the
  outbox and the same refresh as an online save runs (`refreshMoney` or `refreshCosts`).
- **FR-22** If the server refuses an item (`invalid`, `missing_fields`, `not_found`, `admin_only`
  or a 409), the item stays as "Couldn't send", with the server's message. Opening it shows the
  form filled as saved, with the message on top; the user can fix and send it again (same key) or
  delete it. A network or server error keeps the item waiting and tries again later.
- **FR-23** A "Waiting to send" screen (`app/outbox.tsx`) lists the items: what it is (payment,
  cheque, cost, supplier payment), client or supplier, amount, when it was saved, and its state
  (waiting, sending, couldn't send). More shows a "Waiting to send" row with the count when there
  is anything, and Today shows one line "N saved on this phone, not sent yet" that opens it.
- **FR-24** The outbox survives closing the app and restarting the phone. It belongs to the user
  who saved it: logging out with items still waiting asks "N items saved on this phone haven't
  been sent. Log out and delete them?"; if the phone is signed out by the server, the items stay
  and are sent when the same user logs in again.
- **FR-25** Offline, Record payment's "Got paid" button on Today, a job, a bill and a cheque still
  opens the form (FR-20); the server works out totals, numbering and notices when the item is sent.

## 4. Non-functional requirements

- **Alert speed:** an alert leaves the website within a few seconds of the bell notice, after the
  save has answered (the push is sent after the answer, so a slow push never slows a save). Expo's
  and Google's services usually deliver within a minute; Android's battery saving can delay it.
- **Saves never fail because of alerts:** any push error is logged and ignored, as `notify.ts`
  already does for notices.
- **Language:** alert titles and the channel name in the phone's language; every new screen word
  through `t()` with Bangla in `bn.mobile.ts`. Bodies carry names, numbers and amounts as the bell
  does today.
- **Storage:** the persisted cache is limited to 7 days and to the lists and details already
  loaded; the outbox has no size limit but a "Waiting to send" warning shows on Today when anything
  is older than 3 days.
- **Android:** Android 8 and later (Expo SDK 58's minimum). Notification permission on Android
  13 and later. iPhone code paths are written but not released (Q3).
- **Accessibility:** the offline bar and the outbox count are read by screen readers; alert
  titles are full sentences.
- **Offline:** read-only from the saved cache; only the four forms in FR-19 save offline.
- **Builds:** `npm run check` passes before any build; EAS's free plan has a monthly build limit
  and a slower queue, which is enough for this app.

## 5. User flows

**A. First install (admin, Play testing track)**
1. The owner adds the admin's Google account to the testing track; the admin opens the Play link
   and installs Astha.
2. Login → Today. The "Get alerts on this phone?" screen shows once → Turn on → the system asks →
   Allow. The phone's token and language reach the website.

**B. A bounced cheque**
1. Staff marks a cheque Bounced on the website.
2. Within a minute each admin's phone shows "Cheque bounced · <bank> <no> · <client> · ৳…".
3. Tap → the app opens the Cheques view with that cheque highlighted; the notice is read.

**C. A payment at a client's office with no signal**
1. Jobs → the work order → Got paid → the form opens from saved options (FR-20).
2. Fill and Save → "No network. Save it to send later?" → Save → back to the work order;
   Today shows "1 saved on this phone, not sent yet".
3. Back in the office the phone reconnects; the outbox sends it; the work order's money updates;
   the other admins get "Payment recorded".

**D. An offline item the server refuses**
1. A supplier payment was saved offline for a bill that someone deleted on the website meanwhile.
2. When sent, the server answers "That expense no longer exists."; the item shows "Couldn't send"
   in Waiting to send.
3. The admin opens it, picks "Not for one bill", sends again; or deletes it.

**E. Turning alerts off**
Bell → "Alerts on this phone" off → the website stops sending to this phone. On again → FR-7.

**F. Making a release (owner and Claude)**
1. All phase 1–4 PRs are merged on both repos, the website is deployed with `npm run db:deploy`.
2. `npm run check`; `eas build --profile preview` → installed on a real Android phone and every tab
   tried; then `eas build --profile production`.
3. The owner approves; `eas submit` sends it to Play's testing track (only on the owner's yes).

Back or cancel on a form with typed values still asks "Discard this?"; leaving an offline form
the same way.

Routes (all inside `Stack.Protected` in `app/_layout.tsx`):

| Route | Screen |
| --- | --- |
| `app/outbox.tsx` | `OutboxScreen` (Waiting to send) |
| `app/outbox/[id].tsx` | the saved form, opened in its own screen (`RecordPaymentScreen`, `ChequeFormScreen`, `AddCostScreen` or `PaySupplierScreen`) with the saved values |
| `app/alerts-intro.tsx` | `AlertsIntroScreen` (FR-7), shown once after login |

New code goes in `src/push/` (token, permission, listeners) and `src/offline/` (online state,
persisted cache, outbox store and sender).

## 6. UI/UX requirements

- Reuse `src/ui`: `Card`, `Row`, `Button`, `Badge`, `Empty`, `Loading`, `ErrorView`, and the
  existing forms. No new screen design for the four forms: they gain the offline save only.
- The offline bar: page-grey background, small text, an icon; never covers the header buttons.
- Waiting to send: rows as the Payments list, with a state badge (waiting grey, sending green,
  couldn't send red) and the server's message under a refused item.
- The alerts screen (FR-7): the Astha icon, one sentence on what alerts are ("Payments, cheques,
  approvals and deadlines, as they happen"), "Turn on" (primary) and "Not now".
- Android small notification icon: a white Astha mark on transparent, colour Astha green
  `#17733f`.
- Icon and splash from the website's `public/brand` (`astha-logo.svg`, `icon-512.png`) at the
  sizes Expo needs (1024 px icon, adaptive foreground and background).
- Loading, error and empty states on the new screens: Waiting to send empty is "Nothing waiting to
  send".
- Staff see the same alerts screen, bar and outbox; their outbox holds only what they can save
  (payments and cheques).

## 7. API requirements

Existing calls reused (no change): `GET notifications`, `POST notifications/read` (FR-11),
`POST payments`, `POST cheques`, `POST expenses`, `POST expenses/pay` and their options routes
(all take an `Idempotency-Key`; on web PRs #23 and #25), `auth/logout` (already clears the token).

| # | Call | Change | Web file |
| --- | --- | --- | --- |
| 1 | `PATCH devices/current` `{ pushToken, language? }` | **exists, web-repo change needed**: also takes `language` (`en` or `bn`, default `en`), saved on the device; checks the token looks like an Expo push token (`ExponentPushToken[…]`, Q1); answers `{ ok: true }` | `src/app/api/m/v1/devices/current/route.ts` |
| 2 | Push sender | **new, web-repo change needed**: `src/lib/push.ts` `sendPush(notices)`: finds each user's devices with `pushToken`, not revoked, refresh not expired; builds title through the website's own `makeT(device.language)`; sends in groups of 100 to Expo's push API (`https://exp.host/--/api/v2/push/send`) with plain `fetch` and a 10 s timeout, with `EXPO_ACCESS_TOKEN` when set; a ticket error `DeviceNotRegistered` clears that device's token; never throws | new file |
| 3 | `notify.ts` | **web-repo change needed**: `create()` uses `createManyAndReturn` (Postgres, Prisma 6) with `skipDuplicates`, so only rows really made are pushed; then calls `sendPush` inside Next's `after()` so the save answers first | `src/lib/notify.ts` |
| 4 | "Quotation won" notice (Q2) | **web-repo change needed**: in the quotation status action, when the status becomes WON, `notifyAdmins({ kind: "won", title: "Quotation won", body: "<no> · <client> · ৳<total> · <who>", href: "/work-orders/<id>" }, session.userId)` | `src/app/(app)/quotations/actions.ts` |
| 5 | Privacy page | **new, web-repo change needed**: a public page `/privacy` (no login, added to the `middleware.ts` matcher's exceptions) saying what the app keeps (login, push token, device name, data saved on the phone) and that nothing is sold or shared; Google Play needs its address. The owner approves the text | `src/app/privacy/page.tsx`, `src/middleware.ts` |

Push message (Expo): `{ to, title, body, sound: "default", channelId: "alerts", priority: "high",
data: { noticeId, href, kind } }`. `data` carries no amounts beyond what the body shows.

Errors and how the app reacts: `PATCH devices/current` failing (offline, server error) is tried
again at the next launch; the switch shows "Couldn't turn alerts on, try again" only when the user
pressed it. Outbox errors as FR-22. `signed_out` while sending: sending stops, items stay (FR-24).

App side:

- `endpoints.setDevice({ pushToken, language })` (replaces nothing; new).
- `types.ts`: `OutboxItem` (`id`, `kind: "payment" | "cheque" | "expense" | "supplierPayment"`,
  `userId`, `requestKey`, `body`, `label`, `amount`, `savedAt`, `state`, `error`).
- The options queries of the four forms (`qk.paymentOptions`, `qk.chequeOptions`,
  `qk.expenseOptions`, `qk.payOptions`) today use `gcTime: 0`; they keep `staleTime: 0` (always
  reloaded online) but get the persisted cache's 7-day `gcTime`, and the general (no-parameter)
  options are fetched in the background when the Money tab opens online. Persisted queries need a
  `gcTime` at least as long as the cache's 7-day `maxAge`.
- `qk`: no new server keys; the outbox is app state (zustand, persisted), like the language
  (architecture decision M-ADR-002 needs a note: the outbox is the third piece of app state).

The web `docs/MOBILE_API.md` gets a "Push alerts (phase 5)" part: the device call's new field,
what is sent and when, and the outbox's use of `Idempotency-Key`. Its first line still says
"Flutter app"; it becomes "React Native app".

## 8. Database changes

The phone has no database. Web side, one migration:

- `MobileDevice.language String @default("en")`: the language alerts are written in for that
  phone.
- The comment on `MobileDevice.pushToken` changes to "Expo push token" (Q1; no data
  change; no phone has sent a token yet).

## 9. Validation rules

- `PATCH devices/current`: `pushToken` a string (`""` = off), up to 4096 characters; `language`
  `en` or `bn`, anything else is `en`.
- Offline forms: the same checks as online (`paymentProblem`, `costProblem` and the others) run
  before an item goes into the outbox, so obvious mistakes are caught on the spot. The server is
  the final check when the item is sent.
- An outbox item is sent with exactly the body that was saved; the app never changes it except
  when the user edits a refused item.

## 10. Error handling

- No permission for alerts: nothing is sent to the website; the switch says why (FR-9).
- Push token can't be made (no Google Play services on the phone): the switch shows "Alerts
  don't work on this phone"; the bell still works.
- Push sending fails on the website (Expo down, timeout): logged; the bell notice is saved anyway.
- A device whose token is no longer valid: cleared at the first failed send (`DeviceNotRegistered`).
- Outbox send: network or `server_error` → retried with growing waits (30 s, 2 min, 10 min, then
  each time the app opens or the network comes back); refused → "Couldn't send" (FR-22);
  `token_expired` → the client refreshes and repeats with the same key; `signed_out` → stop
  (FR-24).
- A saved item whose first send reached the server but whose answer was lost: the repeat with the
  same key returns the first answer and saves nothing new, as long as it comes within 7 days (the
  website keeps request keys for 7 days, `idempotent.ts`). The outbox retries well within that.

## 11. Security considerations

- Alerts show on the lock screen. They carry what the bell already shows the same user and no
  more: titles, client names and amounts. Staff never get admin-only notices because the website
  makes those only for admins. Android lets each user hide alert content on the lock screen; the
  Release page says so.
- Push tokens are not secret but are tied to one device: the website already moves a token away
  from any other login (`devices/current`), and logging out clears it.
- `EXPO_ACCESS_TOKEN` (Q1) is a server secret on Vercel only, never in the app. The Firebase
  `google-services.json` is given to EAS as a file variable, not committed (already in
  `.gitignore`). Signing keys stay with EAS.
- The persisted cache and the outbox are in the app's private storage (AsyncStorage), not the
  keychain. They hold the same figures the user can already see, and admins' cached data includes
  admin figures. They are deleted at logout and when another user logs in. Fingerprint lock (Q5,
  later) would add a lock in front of them.
- The outbox sends only as the user who saved it; a different user logging in never sends
  another user's items.
- `EXPO_PUBLIC_API_URL` stays a public address, never a secret.
- Store review needs a login for Google's reviewers: a separate test user, never a real person's
  login (section 14).

## 12. Edge cases

- Two phones, one user: both get alerts; tapping one marks the notice read for both (it is one
  row per user).
- The same phone, a different user logs in: the website moves the token to the new login; the old
  user stops getting alerts there; the old user's saved data is cleared (FR-17); the old user's
  outbox items stay hidden from the new user and are sent only if the old user logs in again
  (FR-24).
- A daily notice made again by the morning job (same dedupe key): no second alert (FR-10).
- Many notices at once (the 8:00 morning job): sent in groups of 100; each notice is its own
  alert; Android groups them.
- An alert for a record the user can't open on the phone: opens the website, as the bell does.
- An alert tapped after the record was deleted: the screen shows `not_found` and goes back.
- Language switched while offline: the website gets the new language at the next send.
- Offline item for a bill that was paid in full meanwhile: the server's rules decide (the website
  allows paying more than due for supplier bills, and refuses what it refuses for client bills);
  the item shows the server's message.
- An offline item older than 7 days that was never sent: sent normally; the request key is new to
  the server.
- The phone's date is wrong: the payment's own date is what the user typed; the saved time in the
  outbox list uses the phone clock.
- Admin turned into staff while items wait: admin-only items come back `admin_only` and show
  "Couldn't send".
- App killed while sending: the item stays "sending" at next launch and is sent again with the
  same key (safe).
- Large amounts and long Bangla labels in the outbox list wrap to two lines.

## 13. Acceptance criteria

- [ ] AC-1 (FR-1, FR-3, FR-4) `eas build --profile preview` makes an APK that installs on a real Android phone and reaches the live website; no secret file is in the repo.
- [ ] AC-2 (FR-2) The app shows the Astha icon, splash and version 1.0.0; `app.json` changes are listed in the PR for the owner's approval.
- [ ] AC-3 (FR-5, FR-6) The Release page explains each build and that only the owner submits; the first production build goes to a Play testing track.
- [ ] AC-4 (FR-7, FR-8) After the first login the alerts screen shows once; Turn on asks the system; the device row on the website then has a token and the chosen language.
- [ ] AC-5 (FR-9, FR-16) The switch off clears the token on the website; logging out clears it; no alert arrives after either.
- [ ] AC-6 (FR-10) Recording a payment on the website as staff makes an alert on each admin's phone within a minute, in English or Bangla as each phone is set; the staff member who recorded it gets none.
- [ ] AC-7 (FR-10) Running the morning job twice in one day alerts once per notice.
- [ ] AC-8 (FR-11, FR-12) Tapping an alert from a closed app, the background and the foreground opens the right screen and marks the notice read; an alert while the app is open shows a banner and the bell count changes.
- [ ] AC-9 (FR-13) Android settings show one channel "Alerts".
- [ ] AC-10 (FR-14, Q2) Marking a quotation Won alerts the other admins and adds the notice to the website's bell.
- [ ] AC-11 (FR-15) The bell list titles show in Bangla with Bangla on.
- [ ] AC-12 (FR-17, FR-18) With the network off, the app opens to the last data and shows the offline bar; after logout and login as another user, none of the first user's data shows.
- [ ] AC-13 (FR-19, FR-20, FR-25) With the network off, each of the four forms opens from saved options and saves to the outbox with the message.
- [ ] AC-14 (FR-21) Turning the network on sends each item once; the website shows each record once; the lists refresh.
- [ ] AC-15 (FR-22) An item the server refuses shows "Couldn't send" with the message; fixing and sending saves it once; deleting removes it.
- [ ] AC-16 (FR-23, FR-24) Waiting to send, the More row and the Today line show the count; the outbox survives a restart; logging out with items asks first.
- [ ] AC-17 (section 7 #2, #3) A push failure (Expo unreachable) never stops a save; a `DeviceNotRegistered` ticket clears the token.
- [ ] AC-18 (section 7 #5) `/privacy` opens without login.
- [ ] AC-19 (section 4) Every new word shows in Bangla; the offline bar and outbox count are read by a screen reader.
- [ ] AC-20 `npm run check` passes; pure logic (outbox state changes, retry waits, which items to send, token message choice, offline option choice) has tests in `__tests__/`; the web push sender's grouping and token clearing have a test or a script check.

## 14. Dependencies and constraints

**Before release (not part of this spec's code):** all open phase 1–4 PRs merged on both repos
(phone #5, #6, #3, #4 and the `aidlc-phase-4` branch, #7; web #24, #20, #21, #22, #23, #25), the
website deployed with `npm run db:deploy` (5 migrations waiting, plus this phase's one), and the
closed PRs tidied. The store build is made from phone `main`.

**Web-repo changes:** section 7 rows 1 to 5 and the migration in section 8, on a new web branch
built on `mobile-api-costs` (web PR #25). No new web packages (plain `fetch` to Expo). Follow the
skill `mobile-api-change`.

**Phone packages (each added with `npx expo install`, which picks the SDK 58 version):**

| Package | Why |
| --- | --- |
| `expo-notifications` | permission, push token, alerts, tap handling, Android channel |
| `expo-dev-client` | development build for testing push on a real phone (Expo Go can't) |
| `@react-native-community/netinfo` | knows when the phone is offline; feeds TanStack Query's `onlineManager` |
| `@tanstack/react-query-persist-client`, `@tanstack/query-async-storage-persister` | keeps the last data on the phone (FR-17) |
| `expo-splash-screen` | the splash screen (if SDK 58's template doesn't already include it) |

**Accounts only the owner can open or pay for** (Claude can't open accounts, accept terms or pay):

1. **Expo account** (free): an account for the EAS project; it gives the `projectId` for
   `app.json` and runs the builds. The free plan is enough to start.
2. **Firebase project** (free), under Astha's Google account, as the plan says: Android push goes
   through Firebase Cloud Messaging even with Expo's service. It gives `google-services.json` and
   a service account key that is uploaded to EAS.
3. **Google Play Console** developer account (a one-time US$25 fee) in Astha's name, with
   Google's identity check. As Google's rules stood in 2025, a new **personal** account must run a
   closed test with at least 12 testers for 14 days before it can publish to everyone; an
   **organisation** account (needs a D-U-N-S number) doesn't. The owner should check the current
   rule in the Console when opening the account.
4. **Apple Developer Program** (US$99 a year), only when the iPhone release starts (Q3); then an
   APNs key is uploaded to EAS.
5. **Store declarations** the owner fills in and confirms: Play's Data safety form, content rating,
   target audience, the privacy policy address (section 7 #5), and "App access" (a test login for
   Google's reviewers: a separate test user on the live site, never a real person's login).
6. **Vercel setting:** `EXPO_ACCESS_TOKEN` if the owner turns on Expo's "enhanced
   push security" (suggested).

**Owner facts needed (not scope choices):** the live website address for builds (known issue M8),
whether the app's store name stays "Astha", whether the Play account is personal or
organisation, and whether the logo in `public/brand` may be used as the app icon.

**Known issues touched:** M4 (never run on a device) is closed by AC-1 and the first preview test;
M7 (no offline) is mostly closed; M8 (default address) is closed by the build profiles; M3 (no CI)
stays, so `npm run check` runs by hand before each build.

**Owner questions (scope), answered 2026-12-24 ("Go with all five"): the suggested answer for
each.**

- **Q1 How alerts are sent.** The plan says Firebase directly. Firebase directly would need the
  `firebase-admin` package and a Google service account secret on Vercel, and on iPhone a
  separate Apple setup in the app. Expo's push service takes one kind of token for Android and
  iPhone, is free, and needs no new web package; Firebase is still used underneath for Android.
  *Answer:* Expo's push service.
- **Q2 Which alerts.** *Answer:* every bell notice the user already gets (payment recorded,
  cheque bounced, cheque ready to deposit, approval waiting and answered, follow-up due, delivery
  due or late, bill overdue), plus a new "Quotation won" notice for admins, which the plan lists
  and the website doesn't make yet (FR-14). One on/off switch per phone; a choice per kind of alert
  can come later.
- **Q3 Which store and who first.** *Answer:* Android only on Google Play for now, admins first
  on a testing track for two weeks, then everyone (the plan's own suggestion). iPhone from the same
  code later, once the Apple account exists.
- **Q4 What saves offline.** The plan names notes, payments and cheques. Notes have no phone screen
  or mobile route yet. *Answer:* payments, cheques, costs and supplier payments (all four already
  use request keys); notes join when the "Notes and photos" spec is built. Everything else reads
  from the saved data offline but needs the network to change.
- **Q5 Fingerprint lock and Google sign-in.** The plan lists both as extras. *Answer:* leave
  both for a later spec, so this phase stays about getting the app onto phones; fingerprint lock
  first after this, since it also protects the data saved on the phone.

Facts not found and assumed (correct them if wrong): the first release is Android only and to a
testing track (the plan's suggestion); alerts may show on the lock screen (Android's own setting
can hide them); the app keeps its name "Astha" and id `com.astha.businessmanager`.
