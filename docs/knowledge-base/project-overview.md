# Project overview: Astha Business Manager (mobile)

Status: Phase 0 discovery, 2026-12-17. Written from branch `phase-2-3` (commit `06dc6a2`),
the newest code. `main` has phase 1 (PR #2 merged); phases 2–3 are in open PR #3.

## Purpose

The phone app for the same business and the same people as the web app
(`tasbiul-olive/astha-finance-management`). It lets the owner and staff act away from the desk:
see what needs them today, write and send quotations, approve, mark won or lost, follow jobs,
make challans and bills. It has **no data of its own**: everything comes from the web app's
mobile API (`/api/m/v1`), which runs the website's own rules.

## Technology stack

| Layer | Choice (from `package.json`, `app.json`) |
| --- | --- |
| Framework | Expo SDK `~58.0.0`, React Native `~0.88.0`, React `19.3.0`, TypeScript `~5.9` (strict, `noUncheckedIndexedAccess`) |
| Navigation | Expo Router (file-based, `typedRoutes`), login gate with `Stack.Protected` |
| Server data | TanStack Query 5 (cache, retries, pull to refresh, infinite lists) |
| App state | zustand 5 (login state; language, persisted with AsyncStorage) |
| Secrets | `expo-secure-store` (Keychain / Keystore) for tokens |
| Other Expo modules | `expo-web-browser`, `expo-linking`, `expo-device`, `@expo/vector-icons` |
| Tests and lint | Jest with `jest-expo`; ESLint with `eslint-config-expo` |
| Config | `EXPO_PUBLIC_API_URL` in `.env` (the web app's address) |

Expo package versions other than `expo`, `react` and `react-native` are `*` in `package.json` and
are pinned by running `npx expo install --fix` once. No CI is set up.

## Architecture overview

```
app/                           routes only (Expo Router); each file renders a screen
  _layout.tsx                  providers + login gate (every signed-in route listed here)
  (auth)/login  (tabs)/…  quotations/…  jobs/…  search  notifications
        │
        ▼
src/features/<area>/           screens + their hooks (TanStack Query) + small pure helpers
        │ use endpoints.*, never fetch
        ▼
src/api/  client.ts            fetch wrapper: Bearer token, one shared refresh, ApiError
          index.ts             `endpoints`: one typed function per API call
          types.ts             answer shapes, mirrored by hand from the web repo's routes
          query.ts             QueryClient, query keys, refreshSales()
src/auth/                      secure token store, zustand login store
src/ui/  index.tsx, forms.tsx  Card, Row, StatTile, Button, Chip, Badge, Field, Sheet, BottomBar…
src/theme/  src/i18n/  src/lib/
        │
        ▼  HTTPS
web app /api/m/v1 → website's server actions → PostgreSQL
```

Rules already followed (from `README.md`): screens never call `fetch` or build URLs; server data
lives only in TanStack Query; the server decides what staff see (costs, cash); words go through
`t()`; `src/api/client.ts` has no React or Expo imports so it is unit-tested.

## Important modules

| Module | Where | Notes |
| --- | --- | --- |
| API client | `src/api/client.ts` | Single-flight token refresh; `signed_out` clears tokens and returns to login |
| Login | `src/auth/store.ts`, `src/features/auth` | Email and password; Google not yet |
| Today, search, bell | `src/features/{today,search,notifications}` | Items open phone screens via `src/lib/open-href.ts`, else the website |
| Quotations | `src/features/quotes`, `src/features/quote-editor` | List by client, detail, three-step editor, catalog, cost calculator (admins), send, won/lost, approval |
| Jobs | `src/features/jobs` | List, work order with checklist, new challan, new bill |
| Send | `src/features/send/SendSheet.tsx` | WhatsApp, email with file, mail app, share |
| Language | `src/i18n` | `bn.web.ts` copied from the web; `bn.mobile.ts` for phone-only words |
| Shared formulas | `src/lib/costing.ts` (copied from web), `src/features/jobs/bill-sums.ts` (mirrors web `billTotals`) | Kept the same as the website |

Counts: 17 route files, 14 screens, 46 source files, 4 test files (13 tests).

## Data flow

1. Login posts to `auth/login`; tokens go to secure storage; the user goes to the zustand store.
2. Each screen's hook calls `endpoints.*` through TanStack Query; the client adds the token and,
   on `token_expired`, refreshes once and repeats the call.
3. Writes (`useMutation`) call the API, then `refreshSales()` invalidates quotes, jobs, Today and
   the bell count.
4. A `signed_out` answer anywhere clears tokens and the cache and shows the login screen.

## External integrations

| Service | How |
| --- | --- |
| Web app mobile API | All data; contract in the web repo's `docs/MOBILE_API.md` |
| WhatsApp, phone, email | `wa.me`, `tel:`, `mailto:` links (`src/lib/contact.ts`) |
| Web pages | `expo-web-browser` for records without a phone screen yet |

## Existing technical constraints

- Depends on the web API being deployed with the same version; no API version negotiation beyond `v1`.
- Copies kept in step by hand: `bn.web.ts` and `costing.ts` (`npm run sync:bn`), `src/api/types.ts`.
- Built, not merged: Money tab (phase 4) and costs and reports (phase 4b, admins).
- Phase 5 built on branch `release-push-offline` (not merged, never run on a phone): push alerts, saved data and an outbox for offline payments, cheques, costs and supplier payments, EAS build profiles and the icon. Not yet: the store release itself (needs the owner's accounts), fingerprint lock, Google login, bill photos.
- Never run on a device from this repo's automation: verification so far is unit tests and type
  checks only.

## Existing documentation and AI tooling

- `README.md`: setup, architecture, rules, what works, phases.
- Design canvas and plan (claude.ai artifacts) linked from the README.
- No `CLAUDE.md`, no `.claude/` skills or agents, no `docs/` before this file.

## Branch state

| PR | Branch | State |
| --- | --- | --- |
| #1 | `phase-1-today` (Flutter) | Closed, replaced by React Native |
| #2 | `react-native` | Merged into `main` |
| #3 | `phase-2-3` | Open: quotations and jobs; needs web PR #22 |
