---
name: phase-wise-implementation
description: "Implement an approved Astha mobile task breakdown one phase at a time, checking each phase before the next and keeping the implementation log. Use when the owner approves a task breakdown and asks to build it."
---

# Phase wise implementation

## Purpose
Build features in small verified steps that trace back to the spec.

## When to use
- `docs/task-breakdown/<feature>-tasks.md` is approved by the owner.

## Required context
- `CLAUDE.md`, `coding-standards.md`, `testing-standards.md`, the spec, its review and the task list.

## Steps
1. Create the branch named after the feature (`git-conventions.md`).
2. Start `docs/implementation/<feature>.md` with the phase list.
3. For each task in order: read the files it touches, make the change, follow mobile-screen-development
   or api-integration as fits.
4. At the end of each phase: `npm run check`; fix until it passes; commit with a plain-sentence subject.
5. Log each task: done / blocked, commit, check result, decisions.
6. When information is missing, stop that task, log the question and ask the owner.
7. After the last phase: manual device check, document updates, then hand over to code review.

## Rules and constraints
- Never skip a phase or change approved requirements silently.
- Never invent APIs, schemas or rules; web-side changes go in the web repo by their own tasks.
- No unrelated refactoring; keep existing behaviour working.
- Never push to `main`; never open a PR without the owner's yes.

## Expected output
Commits per phase on the feature branch, an up-to-date implementation log, passing checks.

## Quality checklist
- [ ] `npm run check` passes at every phase end
- [ ] Each task logged with its commit
- [ ] No requirement changed without a spec update
