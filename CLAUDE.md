# Astha mobile app: instructions for AI agents

React Native (Expo SDK 58, TypeScript) phone app for Astha Business Manager. All data comes from
the web app's mobile API (`/api/m/v1` in `tasbiul-olive/astha-finance-management`). The phone has
no database and no business rules of its own.

## Read first

1. `docs/knowledge-base/README.md`, then the documents your task touches.
2. `docs/knowledge-base/coding-standards.md` before writing code.
3. For a feature: its spec in `docs/specifications/`, the spec review in `docs/reviews/`, and the
   task list in `docs/task-breakdown/`.

## Workflow for every feature (AI-DLC)

Feature request → spec (`docs/templates/feature-spec-template.md`) → spec review → approved spec →
task breakdown → approved plan → implementation, phase by phase, with `npm run check` after each →
code review → fix findings → PR description → human approval.

Do not start code for a feature until its spec and task breakdown are approved by the owner.
Small fixes (one file, no new behaviour) can skip the spec but still need `npm run check`.

## Global rules

1. Read the relevant knowledge-base documents before starting.
2. Inspect existing code before proposing changes; reuse `src/ui`, `src/lib` and existing hooks.
3. Follow the existing architecture (`docs/knowledge-base/architecture.md`); an architectural change
   needs an entry in `docs/decisions/architecture-decisions.md` and the owner's approval.
4. Never duplicate existing functionality.
5. The server decides: never recompute stored totals, never unlock admin data on the phone.
6. Never invent API calls, fields or business rules. If the web API lacks something, write it down
   as a web-repo change in the spec and stop.
7. Words on screen go through `t()`; add Bangla to `src/i18n/bn.mobile.ts`.
8. Every signed-in route goes inside `Stack.Protected` in `app/_layout.tsx`.
9. Handle loading, error (with retry) and empty states on every screen.
10. Add tests for pure logic (`__tests__/`).
11. Never expose secrets. `EXPO_PUBLIC_*` values are built into the app, so no secret goes there.
    Never log tokens.
12. Never change `app.json` identity, signing or store settings without the owner's approval.
13. Update the knowledge base in the same change when behaviour or structure changes.
14. Keep `docs/progress/development-status.md` current; never mark unfinished work as done.
15. No destructive or irreversible commands (force push, deleting branches, `expo prebuild`
    committed folders, store submissions) without approval. Never push to `main`; never open a PR
    without the owner's explicit yes.

## Agents (`.claude/agents/<name>.md`)

| Step | Agent | Writes |
| --- | --- | --- |
| 1 | `specification-agent` | `docs/specifications/<feature>.md` |
| 2 | `specification-review-agent` | `docs/reviews/<feature>-spec-review.md` |
| — | owner approves the spec | |
| 3 | `task-breakdown-agent` | `docs/task-breakdown/<feature>-tasks.md` |
| — | owner approves the plan | |
| 4 | `implementation-agent` | code on the feature branch, `docs/implementation/<feature>.md` |
| 5 | `code-review-agent` | `docs/reviews/<feature>-code-review.md` (back to 4 until Approve) |
| 6 | `pull-request-agent` | PR description; opens the PR only on the owner's yes |
| — | owner reviews and merges | |

## Skills (`.claude/skills/<name>/SKILL.md`)

| Step | Skill |
| --- | --- |
| Understand the project or an area | `project-analysis`, `architecture-understanding` |
| Spec and its review | `specification-writing`, `specification-review` |
| Plan | `task-planning` |
| Build | `phase-wise-implementation`, `mobile-screen-development`, `api-integration`, `mobile-api-change` (web repo side: routes, Prisma) |
| Check | `testing-and-validation`, `code-review` |
| Ship and keep docs true | `pull-request-preparation`, `documentation-maintenance` |

## Commands

```
npm install && npx expo install --fix   # first time
npm run check                           # tsc + lint + jest; must pass before a commit
npx expo start                          # run on emulator or phone
npm run sync:bn -- ../astha-finance-management   # copy Bangla words and the cost formula from the web
```

## Where things go

See `docs/knowledge-base/folder-structure.md` ("Where a new thing goes").
