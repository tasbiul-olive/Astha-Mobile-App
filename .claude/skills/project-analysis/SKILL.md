---
name: project-analysis
description: "Survey the Astha mobile repo and the web mobile API before any planning: branches, open PRs, what is built, what changed since the knowledge base was written. Use at the start of a new piece of work, when the knowledge base may be stale, or when asked to \"look at the project\"."
---

# Project analysis

## Purpose
Know the current state of the app before planning or changing anything, and catch where the
knowledge base no longer matches the code.

## When to use
- Starting a new feature, phase or review.
- `docs/knowledge-base/*` "Status:" dates are older than the last commits.
- Asked what is built, what is open or what is next.

## Required context
- `docs/knowledge-base/project-overview.md`, `known-issues.md`, `docs/progress/development-status.md`.
- The web repo `tasbiul-olive/astha-finance-management` (its `docs/MOBILE_API.md`), when the work touches the API.

## Steps
1. `git fetch`, then `git branch -r` and `git log --oneline -15` on `main` and on open work branches.
2. List open PRs in both repos and note which mobile PR waits on which web PR.
3. Compare the folder tree with `folder-structure.md` and `package.json` with `tech-stack.md`.
4. Count routes (`app/**`), screens (`src/features/**/*Screen.tsx`) and tests (`__tests__/`).
5. Check `app/(tabs)/*` for placeholders (`PhaseScreen`) to see which phase is next.
6. Note every place where the documents and the code disagree.

## Rules and constraints
- Read only: change no code and no documents in this skill.
- Report facts with file paths; write "unknown" where you could not check.

## Expected output
A short summary: built, in progress (branch, PR, dependency), not started, and a list of
knowledge-base corrections for the documentation-maintenance skill.

## Quality checklist
- [ ] Both repos' branches and PRs checked
- [ ] Each claim has a file path or PR number
- [ ] Document drift listed, not silently fixed
