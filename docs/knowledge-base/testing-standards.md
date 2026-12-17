# Testing standards (mobile)

Status: 2026-12-18.

## What exists

- Jest with the `jest-expo` preset (`package.json`), tests in `__tests__/*.test.ts`.
- 4 files: API client refresh logic (`client.test.ts`), taka formatting (`money.test.ts`),
  translation (`translate.test.ts`), quotation totals, cost formula and bill sums (`sales.test.ts`).
- No screen or component tests, no end-to-end tests, no CI (known issue M3). The app has not yet
  been run on a device by automation (known issue M4).

## Rules

1. `npm run check` (type check, lint, tests) passes before every commit and at the end of every
   implementation phase.
2. Every pure helper (sums, status rules, form → request mapping) gets tests in `__tests__/`, with
   real-looking Astha data (taka amounts, Bangla-free English keys).
3. Code that talks to the network is tested through a fake `fetchImpl` and an in-memory token store,
   as in `client.test.ts`. No test calls a real server.
4. A bug fix adds a test that fails without the fix, where the code is testable.
5. Tests name the behaviour in plain words: `test("refreshes once when the access token expired, and retries")`.
6. Money: test with lakh-sized amounts and with VAT, discount and advance where the feature has them.

## Manual check on a device (until screen tests exist)

For each screen a phase adds, run `npx expo start` against a local or preview web app and check:
signed out → login only; loading, error with retry, and empty states; Bangla and English; a staff
user does not see admin figures; save errors show the server's sentence and keep the form. Record
the result in the phase's implementation log.

## Not yet decided (needs the owner)

- Adding `@testing-library/react-native` for screen tests.
- A CI workflow (GitHub Actions) running `npm run check` on pull requests.
