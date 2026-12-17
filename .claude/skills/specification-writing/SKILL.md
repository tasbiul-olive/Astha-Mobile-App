---
name: specification-writing
description: "Write a feature spec for the Astha mobile app from the template in docs/templates/feature-spec-template.md. Use when the owner asks for a new feature, screen or phase (for example the Money tab), before any code."
---

# Specification writing

## Purpose
Turn a request into a complete, testable spec that the review, task breakdown and implementation
can follow without guessing.

## When to use
- Any new feature or phase; any change to how a screen behaves.
- Not for a one-file fix with no new behaviour.

## Required context
- The owner's request, quoted.
- `docs/templates/feature-spec-template.md`, `docs/knowledge-base/*`, the design canvas linked from `README.md`.
- The web repo's `docs/MOBILE_API.md`, its routes in `src/app/api/m/v1/`, and the website page the feature mirrors.

## Steps
1. Use project-analysis and architecture-understanding for the area.
2. Copy the template to `docs/specifications/<feature>.md` (kebab-case name).
3. Fill sections 1-14. Functional requirements as `FR-n`, acceptance criteria as `AC-n (FR-n)`.
4. For each API call, check the web code: mark it **exists** (with file) or **new, web-repo change needed**.
5. Describe admin vs staff differences from what the server sends, not from guesses.
6. Put every missing fact under section 14 as a question for the owner.
7. Set status Draft and update `docs/progress/development-status.md`.

## Rules and constraints
- Never invent API calls, fields, statuses or business rules.
- Keep the phone a client: calculations only as previews using the web's formulas.
- Bangla and English, Android and iPhone, loading/error/empty states are always in scope.

## Expected output
`docs/specifications/<feature>.md` with status Draft, and a list of open questions.

## Quality checklist
- [ ] All 14 sections filled or marked "unknown" with a question
- [ ] Every FR has at least one AC
- [ ] Every API call marked exists/new with its web file
- [ ] Web-repo dependencies listed in section 14
