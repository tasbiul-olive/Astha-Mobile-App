# Git and pull request conventions (mobile)

Status: 2026-12-18, from the history of `main` and `phase-2-3`.

## Branches

- `main` is the released app. Nobody pushes to it directly; changes arrive by pull request, merged
  by the owner.
- One branch per feature or phase, short kebab-case named after the work: `phase-2-3`, `aidlc`.
  For a spec-driven feature, use the spec's name: spec `money-payments.md` → branch `money-payments`.
- A branch that needs unreleased web API work says so in its PR (for example "needs web PR #22").

## Commits

- Subject: one plain sentence saying what changed for the user, no prefix or ticket tag, about 70
  characters (`Quotations and jobs on the phone (phases 2 and 3)`).
- Body: what was added, grouped by area, and which tests cover it.
- `npm run check` passes before each commit. No commented-out code, no `.env`, no native folders.
- Commits made with an AI agent end with its `Co-Authored-By:` line.

## Pull requests

- Opened only with the owner's explicit yes. The PR agent prepares the description; a person merges.
- Description: summary, motivation, what changed (by area), files, tests run (with `npm run check`
  output), screenshots for screen changes, breaking changes, risks, and links to the spec, spec
  review, task breakdown and code review documents.
- Base on `main` unless the work stacks on an open branch; say which in the description.
- Never force-push a branch someone else is reviewing; never delete branches without the owner's OK.
