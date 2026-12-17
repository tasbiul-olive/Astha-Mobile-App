---
name: specification-review
description: "Review a mobile feature spec in docs/specifications for gaps, ambiguity, missing edge cases, conflicts with the architecture and untestable requirements, and write the review. Use after a spec is drafted and before task breakdown."
---

# Specification review

## Purpose
Stop incomplete or wrong specs before they become code.

## When to use
- A spec has status Draft or In review.
- A spec changed after approval.

## Required context
- `docs/specifications/<feature>.md`, the knowledge base, `CLAUDE.md` rules.
- The web repo's mobile API code for each call the spec names.

## Steps
1. Check every template section is filled; list "unknown" items.
2. For each FR: is it clear, testable and covered by an AC?
3. Verify each API call against the web code (path, body, answer, error codes, admin-only fields).
4. Check against architecture: thin routes, React Query, `t()` words, `Stack.Protected`, server decides.
5. Look for edge cases: empty, large taka amounts, partial payments, cancelled records, offline,
   `token_expired`, `admin_only`, record changed on the website, long Bangla text.
6. Check security: staff never see admin figures; links and sharing are safe.
7. Check feasibility with Expo SDK 58 managed workflow (no native folders).
8. Write findings as Blocking / Should fix / Suggestion, each with the section and a proposed fix.

## Rules and constraints
- Do not approve a spec with any Blocking finding or open question that changes scope.
- Do not rewrite the spec yourself; the spec author changes it.

## Expected output
`docs/reviews/<feature>-spec-review.md` ending with **Approve** or **Changes needed**.

## Quality checklist
- [ ] Each API call checked in the web code
- [ ] Each FR mapped to an AC
- [ ] Verdict stated, with reasons
