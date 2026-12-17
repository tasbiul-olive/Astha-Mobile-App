# Architecture (mobile)

Status: 2026-12-18, branch `phase-2-3`.

```
app/ (Expo Router routes)          thin: pick a feature screen
  └─ src/features/<area>/*Screen   UI, local form state
       ├─ use-<area>.ts hooks      React Query: useQuery / useMutation with keys from qk
       │    └─ endpoints (src/api/index.ts) → client.ts → HTTPS → web /api/m/v1
       ├─ pure helpers (status.ts, state.ts, bill-sums.ts, lib/costing.ts)   tested in __tests__
       └─ src/ui (shared widgets), src/theme, src/i18n (useT)
src/auth/store.ts (zustand)  ← secure storage (tokens, user)
```

## Rules

- **The server decides.** Business rules, numbering, permissions and admin-only data all come
  from the web app. The phone shows and sends; it never recomputes stored totals or unlocks
  admin features by itself. Live previews (quotation totals, cost calculator, bill sums) use
  the same formulas as the web (`costing.ts` copied) and the server's answer replaces them on save.
- **Server data lives in React Query**, keyed by `qk`; after a write call `refreshSales()` or
  invalidate the matching keys. Don't copy server data into zustand.
- **Screens are features, routes are thin.** `app/**` files only render a screen from `src/features`.
- **Every signed-in route** is listed inside `Stack.Protected` in `app/_layout.tsx`.
- **Words** go through `t()`; English is the key, Bangla comes from `bn.web.ts` (copied) then
  `bn.mobile.ts`.
- **Web links** in API answers go through `openHref()`; pages without a phone screen open the website.
- **Forms** use the pieces in `src/ui/forms.tsx` (Field, FieldRow, PickerField, Sheet, BottomBar).
  Saves disable the button while sending and show the server's error sentence.

## Flow of a write (example: new challan)

1. `ChallanScreen` loads `GET work-orders/:id/challan-draft`.
2. The user edits quantities; local state only.
3. Save → `endpoints.saveChallan` → `POST challans` → the web runs its own `saveChallan` action.
4. On `{ id }`: `refreshSales()`, go back to the job. On error: show `message`, keep the form.
