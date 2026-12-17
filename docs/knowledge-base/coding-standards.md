# Coding standards (mobile)

Status: 2026-12-18. Taken from the code on `phase-2-3`; follow what is here, and when the code and
this file disagree, raise it rather than pick one silently.

## TypeScript

- `strict` and `noUncheckedIndexedAccess` are on (`tsconfig.json`). No `any`; use `unknown` and
  narrow. No `@ts-ignore`.
- Import from `src` with the `@/` alias (`@/api`, `@/ui/forms`); relative imports only inside one
  feature folder (`./Stepper`).
- Types for API answers live in `src/api/types.ts` and must match the web route's answer. Change
  both repos together (known issue M1).
- `type` aliases, not `interface`, as in the existing code.

## Naming and files

| Thing | Rule | Example |
| --- | --- | --- |
| Screen component | `PascalCase` + `Screen`, named export | `export function ChallanScreen()` |
| Screen file | same name, `.tsx`, in `src/features/<area>/` | `src/features/jobs/ChallanScreen.tsx` |
| Route file | thin file in `app/` that renders the screen, default export | `app/jobs/[id]/challan.tsx` |
| Data hooks | `use-<area>.ts`, functions `useX` | `use-quotes.ts` → `useQuoteList` |
| Pure helpers | kebab-case `.ts` next to the feature | `bill-sums.ts`, `status.ts` |
| Folders | kebab-case | `quote-editor` |
| Styles | one `const s = StyleSheet.create({...})` at the end of the file | |
| Constants | `UPPER_SNAKE` | `ACCESS`, `OFFLINE` |

## Screens

- A screen loads with React Query and shows `<Loading />`, `<ErrorView … onRetry />` or the content.
  Lists show `<Empty />` when empty, and support pull-to-refresh where the list can change.
- Split the form into an inner component that receives loaded data (see `ChallanScreen` → `Form`),
  so form state starts from real data.
- Header titles: set in `app/_layout.tsx` when fixed, or with `<Stack.Screen options={{ title: t("…") }} />`
  inside the screen when they depend on data.
- Use `src/ui` and `src/ui/forms` pieces (Card, Row, Button, Field, PickerField, Sheet, BottomBar,
  Chip, Badge, TotalLine). Add a new shared piece only when two screens need it.
- Colours, spacing, radius and text styles come from `@/theme`. Add a new colour to the theme
  rather than a raw hex value in a screen (three older ones remain in `WorkOrderScreen`,
  `QuoteEditorScreen` and `QuoteDetailScreen`).
- Admin-only parts render only when the server sent the data (for example `costing` is present),
  never based on the role alone.

## Data and API

- Screens never call `fetch` or build URLs. Add a function to `endpoints` in `src/api/index.ts`.
- Reads: `useQuery` / `useInfiniteQuery` with keys from `qk` in `src/api/query.ts`. Add new keys
  there; inline keys only for single-screen drafts (`["jobs", "challan-draft", id]`).
- Writes: `useMutation`; on success call `refreshSales()` or invalidate the affected keys, then
  navigate. While sending, the button is `busy` and disabled.
- Errors: show `errorMessage(e)` (the server's sentence). Never show raw error objects or codes.
- Money values from the server are strings or numbers as the API sends them; format with
  `src/lib/money.ts` (lakh grouping). Never round or recompute stored totals.
- Dates: ISO strings from the server; format with `src/lib/dates.ts`.

## Language

- Every visible word goes through `t("English text")`; placeholders as `t("Coming in phase {n}", { n })`.
- New phone-only words: add the Bangla to `src/i18n/bn.mobile.ts`. Words the website already has
  come from `bn.web.ts`; never edit that file by hand (`npm run sync:bn`).

## State

- Server data: React Query only. App state (sign-in, language): zustand stores in `src/auth` and
  `src/i18n`. Do not add a store for server data.
- Persisted app state uses AsyncStorage; tokens and the user use `expo-secure-store` only.

## Comments

- A one-line `/** … */` above exported functions and screens says what it does in plain words.
- Explain why, not what; no commented-out code.

## Security

- No secrets in the repo or in `EXPO_PUBLIC_*`. No logging of tokens, passwords or API answers.
- Links from the API open through `openHref()` / `openOnWeb()`; do not open arbitrary URLs.
