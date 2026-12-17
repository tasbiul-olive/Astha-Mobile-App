---
name: task-planning
description: "Break an approved Astha mobile spec into small, ordered, independently checkable tasks with files, dependencies, size and done-when checks. Use after the spec review approves a spec."
---

# Task planning

## Purpose
Give implementation a plan it can follow one task at a time.

## When to use
- The spec is Approved and its review says Approve.

## Required context
- `docs/specifications/<feature>.md`, `docs/reviews/<feature>-spec-review.md`.
- `folder-structure.md` ("Where a new thing goes") and the existing code of the area.

## Steps
1. List the web-repo tasks first (new routes or fields), marked as blocking the mobile tasks that need them.
2. Order mobile tasks bottom-up: types in `types.ts` → `endpoints` → `qk` keys → hooks →
   pure helpers with tests → shared UI (only if needed) → screens → routes and `Stack.Protected` →
   Bangla words → document updates.
3. Group tasks into implementation phases that each end with `npm run check` passing.
4. For each task: id (`T-n`), FRs covered, files, depends on, size S/M/L, done when.
5. Add a final task for the manual device check (testing-standards.md) and knowledge-base updates.

## Rules and constraints
- A task touches one concern and can be reviewed alone.
- No task adds scope that is not in the spec.

## Expected output
`docs/task-breakdown/<feature>-tasks.md` with phases, tasks and a FR → task table.

## Quality checklist
- [ ] Every FR is covered by a task
- [ ] Dependencies and web-side blockers explicit
- [ ] Each phase ends with a check
