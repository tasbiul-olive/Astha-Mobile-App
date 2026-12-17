---
name: testing-and-validation
description: "Test and validate Astha mobile changes: npm run check, unit tests for pure logic, fake-fetch client tests and the manual device checklist. Use at the end of every implementation phase and before code review."
---

# Testing and validation

## Purpose
Prove a change works before anyone reviews or merges it.

## When to use
- End of each implementation phase; before code review; after fixing review findings.

## Required context
- `docs/knowledge-base/testing-standards.md`, the spec's acceptance criteria, existing `__tests__/`.

## Steps
1. `npm install` and `npx expo install --fix` if packages changed (ask first if the project's packages
   have not been installed in this environment).
2. Write tests for new pure helpers in `__tests__/`, with real-looking taka amounts.
3. Network code: fake `fetchImpl` and memory token store, as in `client.test.ts`.
4. Run `npm run check`; fix failures; never skip or delete a failing test to pass.
5. Manual device check (emulator or phone against a local or preview web app): login gate,
   loading/error/empty, Bangla and English, staff vs admin, save errors keep the form.
6. Record results per AC in `docs/implementation/<feature>.md`.

## Rules and constraints
- No test calls a real server.
- Report what could not be checked (for example no device available) instead of claiming it passed.

## Expected output
Passing `npm run check`, new tests, and an AC-by-AC result list in the implementation log.

## Quality checklist
- [ ] Check output recorded
- [ ] Each AC has a result or "not checked" with reason
- [ ] No disabled or skipped tests
