---
name: api-integration
description: "Connect the Astha mobile app to a mobile API call: answer types, endpoints function, query keys, hooks, invalidation and error codes. Use when a screen needs data or a write that the web's /api/m/v1 provides."
---

# Api integration

## Purpose
Add calls in one place, typed, cached and refreshed the same way everywhere.

## When to use
- A spec or task needs a call under `/api/m/v1`.
- The web changed an answer shape.

## Required context
- The web repo's `docs/MOBILE_API.md` and the route file under `src/app/api/m/v1/`.
- `src/api/client.ts`, `index.ts`, `query.ts`, `types.ts`; `api-documentation.md`.

## Steps
1. Read the web route and its helper to get the exact request, answer and error codes.
2. Add or update the answer type in `src/api/types.ts` to match it exactly.
3. Add one function to `endpoints` in `src/api/index.ts` (use `clean()` for optional query values).
4. Add a key to `qk` in `src/api/query.ts`.
5. Add hooks in `src/features/<area>/use-<area>.ts` (`useQuery`, `useInfiniteQuery` with `nextBefore`, `useMutation`).
6. After writes, invalidate the right keys (`refreshSales()` for quotes, jobs, Today and the bell).
7. Map error codes to behaviour per `MOBILE_API.md` (the client already handles refresh and sign-out).
8. Add a row to the endpoints table in `docs/knowledge-base/api-documentation.md`.

## Rules and constraints
- Never call a route that does not exist on the web; if missing, use mobile-api-change.
- Do not change `client.ts` refresh logic without updating `__tests__/client.test.ts`.

## Expected output
Typed endpoint, key, hooks and updated API documentation.

## Quality checklist
- [ ] Type matches the web answer field by field
- [ ] Invalidation after writes
- [ ] Docs table updated
