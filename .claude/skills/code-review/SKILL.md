---
name: code-review
description: "Review Astha mobile changes against the spec, the architecture and the standards, classify findings Critical/High/Medium/Low/Suggestion, and write the code review. Use after implementation, before a PR."
---

# Code review

## Purpose
Catch bugs, security problems and drift from the spec before a person merges.

## When to use
- A feature's implementation log says all phases are done.
- Any branch before its PR is prepared.

## Required context
- The diff against the base branch, the spec, spec review, task breakdown and implementation log.
- `CLAUDE.md`, `coding-standards.md`, `testing-standards.md`, `architecture.md`.

## Steps
1. Read the full diff; list files changed.
2. Spec match: each AC met? Anything built that the spec does not ask for?
3. Correctness: wrong keys or missing invalidation, stale form state, unhandled errors, money
   formatting, dates, paging (`nextBefore`).
4. Architecture: thin routes, no `fetch` in screens, React Query for server data, `Stack.Protected`, `t()`.
5. Security: tokens never logged or stored outside secure storage; no secrets in `EXPO_PUBLIC_*`;
   admin-only data only when the server sends it; links via `openHref`.
6. Performance: list rendering, needless refetches, large images.
7. Tests: pure logic covered; `npm run check` output present.
8. Docs: knowledge base and status updated.
9. Write each finding with severity, file:line, problem and fix.

## Rules and constraints
- Do not approve with open Critical or High findings.
- Review only; the implementation fixes findings.

## Expected output
`docs/reviews/<feature>-code-review.md` with findings by severity and **Approve** or **Changes needed**.

## Quality checklist
- [ ] Every AC checked
- [ ] Each finding has severity, location and fix
- [ ] Verdict follows the Critical/High rule
