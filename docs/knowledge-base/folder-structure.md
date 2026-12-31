# Folder structure (mobile)

Status: 2026-12-31.

```
app/                         screens by URL (Expo Router); thin files that render a feature screen
  _layout.tsx                providers + sign-in gate; EVERY signed-in route is listed here
  (auth)/login.tsx
  (tabs)/                    bottom tabs: index (Today), quotes, jobs, money (payments, cheques, bills due, costs), more
  quotations/new, quotations/[id]/index|edit, quotations/client/[clientId]
  jobs/[id]/index|challan|bill
  payments/new|[id], cheques/new, cash (admins)
  expenses/new|pay|[id], suppliers/index|new|[id], reports (admins: costs and reports)
  search.tsx, notifications.tsx, outbox.tsx (Waiting to send), alerts-intro.tsx
src/
  api/        client.ts (fetch, tokens, refresh), index.ts (endpoints, API_URL),
              query.ts (query client, keys qk, refreshSales, refreshMoney, refreshCosts), types.ts (answer shapes)
  auth/       store.ts (sign-in state), token-store.ts (secure storage)
  features/   one folder per area: auth, today, search, notifications, quotes, quote-editor,
              send, jobs, money, costs, reports, more, placeholder; screens, hooks (use-*.ts), pure helpers
  i18n/       index.ts (useT, language store), translate.ts, bn.web.ts (copied), bn.mobile.ts
  lib/        contact, costing (copied), dates, money, open-href, open-web
  offline/    online.ts (network state), persist.ts (saved data), outbox*.ts (saved-offline items),
              sender.ts, save-later.ts, offline-form.ts, offline-options.ts (forms offline)
  push/       register.ts (token, switch), PushListener.tsx (taps), AlertsIntroScreen.tsx, push-logic.ts
  theme/      colours, spacing, type
  ui/         index.tsx (shared pieces), forms.tsx (fields, chips, sheets, bars)
__tests__/    jest tests for pure code
scripts/      sync-bn.mjs
assets/       icon, adaptive icon, splash and alert icon (from the website's logo)
app.config.ts, eas.json   build settings (release.md)
docs/         knowledge-base, decisions, progress, templates, specifications, reviews,
              task-breakdown, implementation
.claude/      skills/<name>/SKILL.md and agents/<name>.md (AI-DLC); CLAUDE.md at the root
```

## Where a new thing goes

| New thing | Put it in |
| --- | --- |
| A screen | `src/features/<area>/<Name>Screen.tsx`, and a thin route file in `app/` |
| A signed-in route | also list it inside the first `Stack.Protected` in `app/_layout.tsx` |
| A call to the API | a function in `endpoints` (`src/api/index.ts`) and its answer type in `types.ts` |
| Reading data in a screen | a hook in `src/features/<area>/use-<area>.ts` with a key from `qk` |
| Pure logic (sums, status rules) | a `.ts` file next to the feature, with a test in `__tests__/` |
| A shared widget | `src/ui/` |
| A word on screen | `t("…")`; Bangla in `bn.mobile.ts`, unless the web's `bn.ts` already has it |
