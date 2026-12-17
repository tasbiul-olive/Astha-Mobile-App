---
name: mobile-screen-development
description: "Build or change a screen in the Astha mobile app (Expo Router route, feature screen, hooks, forms, Bangla words) following the app's patterns. Use for any UI work in app/ or src/features/."
---

# Mobile screen development

## Purpose
Make every screen behave the same way: loading, errors, refresh, words, roles.

## When to use
- Adding a screen, sheet or tab; changing a form or list.

## Required context
- `architecture.md`, `folder-structure.md`, `coding-standards.md`.
- A similar existing screen to copy from: lists `JobsScreen`, details `WorkOrderScreen`,
  forms `ChallanScreen` / `BillScreen`, multi-step `QuoteEditorScreen`.

## Steps
1. Screen in `src/features/<area>/<Name>Screen.tsx` (named export); thin route file in `app/`.
2. Signed-in route: add it inside the first `Stack.Protected` in `app/_layout.tsx` with its title.
3. Data through hooks in `use-<area>.ts` with keys from `qk`; no `fetch` in screens.
4. States: `Loading`, `ErrorView` with retry, `Empty`, pull-to-refresh for lists.
5. Forms: inner component fed by loaded data; `src/ui/forms` fields; save button `busy`; show
   `errorMessage(e)` and keep the form on error; `refreshSales()` or invalidate keys on success.
6. Words via `t()`; add Bangla for new words to `src/i18n/bn.mobile.ts`.
7. Admin-only blocks render only when the server sent the data.
8. Colours and spacing from `@/theme`.
9. Run `npm run check`; check on an emulator in Bangla and English.

## Rules and constraints
- Reuse `src/ui` pieces; add a shared piece only when two screens need it.
- No business rules on the phone beyond previews with the web's formulas.

## Expected output
Working screen and route, Bangla words, passing checks.

## Quality checklist
- [ ] Route listed in `Stack.Protected`
- [ ] Loading, error, empty states
- [ ] Every word through `t()` with Bangla
- [ ] Staff view checked
