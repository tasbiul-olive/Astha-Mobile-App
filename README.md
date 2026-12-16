# Astha Business Manager: mobile app

React Native app (Expo, TypeScript) for Android and iPhone. It works on the same data as the
web app (`astha-finance-management`) through its mobile API at `/api/m/v1`.

- Design: https://claude.ai/artifact/DRUWXC3hMdLnaYYo9WSmrN
- Plan: https://claude.ai/artifact/Lthr7UpbdSyZwEyrZ29GvG
- API: `docs/MOBILE_API.md` in the web repo

## Setup (once, on your computer)

Needs Node 22.13 or newer, and Android Studio (emulator) or the Expo Go app on your phone.

```
git clone https://github.com/tasbiul-olive/Astha-Mobile-App.git
cd Astha-Mobile-App
npm install
npx expo install --fix      # pins every Expo package to the versions SDK 58 expects
cp .env.example .env        # then set EXPO_PUBLIC_API_URL
npx expo start              # press a for Android, i for iPhone, or scan the QR code
```

`EXPO_PUBLIC_API_URL` is the web app's address: `http://10.0.2.2:3000` reaches `npm run dev` on
your computer from the Android emulator; use your computer's LAN address (for example
`http://192.168.0.10:3000`) from a real phone, or the live `https://…vercel.app` site.

The web app needs the mobile API (web PR "Mobile API v1") deployed and `npm run db:deploy` run.

```
npm run check      # TypeScript, lint and tests
```

## Architecture

```
app/                      Routes only (expo-router: the file path is the URL)
  _layout.tsx             Providers + login gate (signed out → login, signed in → app)
  (auth)/login.tsx
  (tabs)/_layout.tsx      Today · Quotes · Jobs · Money · More
  (tabs)/index.tsx …      Each file just renders a screen from src/features
  search.tsx, notifications.tsx

src/
  api/
    client.ts             fetch wrapper: Bearer token, one shared refresh, ApiError (no React)
    types.ts              Shapes of every API answer, matching the web repo's routes
    index.ts              The configured client + `endpoints` (one typed function per call)
    query.ts              TanStack Query client and query keys
  auth/
    token-store.ts        Tokens in the Keychain / Keystore (expo-secure-store)
    store.ts              Login state (zustand): restore, login, logout, signed-out
  features/<area>/        Screens and their hooks, one folder per area
  i18n/                   t(): English is the key; Bangla = web's bn.ts + phone-only words
  ui/                     Card, Row, StatTile, Button, IconButton, Loading, ErrorView
  theme/                  Colours, spacing, text styles from the web app
  lib/                    Taka formatting, dates, open a record, call/WhatsApp, the cost
                          formula (copied from the web by `npm run sync:bn`)
```

Rules:

- **Screens never build URLs or call `fetch`.** They use `endpoints` through TanStack Query
  hooks, so loading, errors, caching and pull-to-refresh work the same everywhere.
- **Server data lives in TanStack Query; app state in zustand.** Only the login and the
  language are app state.
- **Words go through `t()`.** New phone-only words go in `src/i18n/bn.mobile.ts`; web words
  come from the web with `npm run sync:bn -- ../astha-finance-management`.
- **The server decides what staff see.** The app hides what the API leaves out
  (e.g. `inAccounts` is `null` for staff); it never filters private figures itself.
- `src/api/client.ts` has no React or Expo imports, so its refresh logic is unit-tested.

## What works now

- Login with email and password, kept in secure storage; tokens refresh by themselves; signed-out
  phones return to the login screen; Log out in More.
- Today: money tiles (money in accounts for admins only) and every Today section from the web.
- Search, and the bell (notifications, mark read, unread badge).
- Bangla / English switch on the login screen and in More, remembered between launches.
- **Quotations:** by client or all, with status chips; a client's quotations with call and
  WhatsApp; new quotation in three steps (client, items, review) with add from catalog and, for
  admins, my cost and the cost calculator; quotation screen with send (WhatsApp, email, share),
  won, lost with reason, approve or send back, copy for next year, revision and edit.
- **Jobs:** running jobs with step progress and due dates; work order with money, the job
  checklist (tap to tick), items delivered and billed, challans and bills; new challan with
  quantities; new bill with VAT, discount and advance, saved as draft or sent.
- Today items, search hits and notices open these screens; other records open on the website.

## Phases

0. Mobile API in the web repo
1. Login, Today, search, bell, Bangla (built)
2. Quotations (built)
3. Jobs: work orders, challans, bills (built)
4. Money: payments, cheques, costs, cash, reports
5. Store release (EAS Build), push alerts, offline outbox
