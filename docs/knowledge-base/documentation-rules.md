# Documentation rules (mobile)

Status: 2026-12-18.

1. The knowledge base (`docs/knowledge-base/`) is the single source of truth for how the app works.
   Each fact lives in one document; others link to it.
2. Write what the code does, with file paths. Say "unknown" rather than guess. Put "Status: <date>"
   at the top and update it when you change the file.
3. A change that alters behaviour, structure, packages or the API updates the matching documents in
   the same commit. The code review checks this.
4. Decisions that change architecture get an entry in `docs/decisions/architecture-decisions.md`
   (`M-ADR-<n>`: decision, date, status, consequences). Shared web/mobile decisions go in the web
   repo's file.
5. `docs/progress/development-status.md` is updated when a phase or feature starts, waits for
   approval, or is merged.
6. Feature documents use one name across folders (kebab-case, for example `money-payments`):

| Step | File |
| --- | --- |
| Spec | `docs/specifications/<feature>.md` (from `docs/templates/feature-spec-template.md`) |
| Spec review | `docs/reviews/<feature>-spec-review.md` |
| Task breakdown | `docs/task-breakdown/<feature>-tasks.md` |
| Implementation log | `docs/implementation/<feature>.md` |
| Code review | `docs/reviews/<feature>-code-review.md` |

7. The API contract is the web repo's `docs/MOBILE_API.md`. Do not copy it here; link to it and
   describe only how the app uses it (`api-documentation.md`).
8. Never put secrets, tokens, customer data or real phone numbers in documents.
