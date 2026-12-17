# Architecture decisions (mobile)

Decisions shared with the website (roles, mobile API, AIDLC) are recorded in the web repo's
`docs/decisions/architecture-decisions.md` (ADR-004, ADR-009, ADR-010, ADR-011). Mobile-only ones:

## M-ADR-001 Expo with Expo Router (2026-12-17, accepted)
- **Decision:** Expo SDK 58 managed app; screens as files in `app/`; no committed native folders.
- **Consequences:** builds through Expo tools; native changes need config plugins.

## M-ADR-002 Server data in React Query, app state in zustand (2026-12-17, accepted)
- **Decision:** every API read is a React Query hook with a key from `qk`; only sign-in and language live in zustand.
- **Consequences:** no hand-made caches; writes invalidate keys (`refreshSales`).

## M-ADR-003 Tokens in secure storage, gate in the router (2026-12-17, accepted)
- **Decision:** tokens in `expo-secure-store`; `Stack.Protected` decides what a signed-out user can open.
- **Consequences:** every new signed-in route must be listed in the gate.

## M-ADR-004 Copy shared logic, don't share a package (2026-12-17, accepted)
- **Decision:** `bn.ts` and `costing.ts` copied by `npm run sync:bn`; API types copied by hand.
- **Consequences:** simple builds; drift risk (known issue M1).

## M-ADR-005 Unbuilt screens open the website (2026-12-17, accepted)
- **Decision:** `openHref` sends links the app cannot show yet to the web page in an in-app browser.
- **Consequences:** every web feature is reachable from the phone while screens are added phase by phase.
