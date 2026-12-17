---
name: mobile-api-change
description: "Plan or make a change to the web repo's mobile API (route, helper, Prisma model, migration) that a mobile feature needs. Use when a spec marks an API call as new, or the phone needs a field the server does not send. Covers backend and database work for the mobile app."
---

# Mobile api change

## Purpose
Keep the server the single owner of data and rules when the phone needs something new.

## When to use
- A spec section 7 item is marked "new, web-repo change needed".
- A database change is needed for a mobile feature (section 8).

## Required context
- Web repo `tasbiul-olive/astha-finance-management`: `docs/MOBILE_API.md`, `src/lib/mobile/*`
  (auth, tokens, params, run-action, sales, jobs), `src/app/api/m/v1/**`, `prisma/schema.prisma`,
  its `docs/knowledge-base/` and `docs/decisions/`.

## Steps
1. Find the website feature the call mirrors and its server action.
2. Reads: add a helper in `src/lib/mobile/` that queries with Prisma and leaves out admin-only
   fields for staff; route file returns `json(...)` and uses `errorResponse`.
3. Writes: run the website's own server action as the user through `run-action.ts` / `runAsUser`;
   do not copy business rules.
4. Every route checks the phone token (see existing routes); routes stay listed as public in `src/middleware.ts`.
5. Database: change `prisma/schema.prisma`, add a migration; the owner runs `npm run db:deploy`.
6. Update `docs/MOBILE_API.md` and the web knowledge base.
7. In the web repo, run its type check and build; work on a web branch based on `staging`.
8. Note the web PR the mobile branch depends on.

## Rules and constraints
- Errors as `{ error: { code, message } }` with the codes in `MOBILE_API.md`.
- Never return admin-only figures to staff; never weaken token checks.
- No migration is run against a live database without the owner.
- Web branches never go to `main` directly.

## Expected output
Web-repo branch with route, helper, docs (and migration if needed), and the PR link recorded in the mobile spec.

## Quality checklist
- [ ] Token checked and role filtering on the server
- [ ] Writes reuse the website's action
- [ ] `MOBILE_API.md` updated
- [ ] Web build passes
