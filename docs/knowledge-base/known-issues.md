# Known issues and technical debt (mobile)

Status: 2026-12-21. Listed only, not fixed.

| # | Issue | Where | Risk |
| --- | --- | --- | --- |
| M1 | API answer types, `bn.web.ts` and `costing.ts` are hand-kept copies of the web repo | `src/api/types.ts`, `src/i18n`, `src/lib/costing.ts` | Medium: drift when only one repo changes |
| M2 | Most Expo packages are `*` in `package.json` | `package.json` | Medium: unpinned versions until `npx expo install --fix` is run |
| M3 | No CI; `npm run check` exists but runs only by hand | no `.github/` | High |
| M4 | The app has never been run on a device or emulator; checks so far were type check and 13 unit tests run outside Jest | session notes | High |
| M5 | PR #3 (quotations and jobs) needs the web PR #22 deployed | GitHub | High: the screens call routes that are not live |
| M6 | Money tab, costs and reports are built but not merged; until web PRs #20–#23 and the costs routes are deployed, these screens show an error | `src/features/money`, `src/features/costs`, `src/features/reports` | Medium |
| M7 | No offline support: every screen needs the network | — | Low |
| M8 | Default API address is the Android emulator's `10.0.2.2:3000` when `.env` is missing | `src/api/index.ts` | Low: a build without `.env` cannot reach the live site |

Missing information: the live site address for builds, the store accounts (Play, App Store),
and who signs and publishes builds.
