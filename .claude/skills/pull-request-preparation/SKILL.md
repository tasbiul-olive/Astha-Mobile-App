---
name: pull-request-preparation
description: "Prepare a pull request description for an Astha mobile branch from the git diff and the feature's documents. Use when code review approves a branch; does not open the PR without the owner's yes."
---

# Pull request preparation

## Purpose
Give the owner one clear page to decide on a merge.

## When to use
- Code review verdict is Approve, or the owner asks for a PR description.

## Required context
- `git log` and `git diff --stat` against the base, the spec, reviews, task breakdown and implementation log.
- `git-conventions.md`.

## Steps
1. Read the commits and the diff by area.
2. Write: Title (plain sentence), Summary, Motivation, Implementation details, Files changed,
   Testing performed (with `npm run check` result and device checks), Screenshots (if screens changed),
   Breaking changes, Risks and limitations, Related documents (spec, spec review, tasks, code review),
   and the web PR this depends on.
3. List completed tasks (`T-n`) and any not done.
4. Save the description in `docs/implementation/<feature>.md` under "PR description".
5. Ask the owner before opening the PR; open it only on their yes, base as they say.

## Rules and constraints
- Never open, merge or close a PR without the owner's explicit yes.
- Do not claim tests or screenshots that do not exist.

## Expected output
A ready PR description, and the PR itself only after the owner's yes.

## Quality checklist
- [ ] Every section present
- [ ] Web dependency named
- [ ] Testing section matches the implementation log
