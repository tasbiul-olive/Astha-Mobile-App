---
name: documentation-maintenance
description: "Keep the Astha mobile knowledge base, decisions, progress page, CLAUDE.md and these skills accurate when the code or architecture changes. Use after a merge, after any structural change, or when project-analysis finds drift."
---

# Documentation maintenance

## Purpose
Keep the knowledge base the single source of truth.

## When to use
- A feature or phase is merged.
- Packages, folders, routes, API calls or rules changed.
- project-analysis reported drift.

## Required context
- `docs/knowledge-base/documentation-rules.md`, the changed files, the web repo's `docs/MOBILE_API.md`.

## Steps
1. List what changed (diff or merged PR).
2. Update the matching documents: `folder-structure.md`, `architecture.md`, `tech-stack.md`,
   `api-documentation.md`, `authentication.md`, `known-issues.md`, `project-overview.md`.
3. Update "Status:" dates; mark fixed known issues and add new ones.
4. Record architecture changes as a new `M-ADR-n` in `docs/decisions/architecture-decisions.md`.
5. Update `docs/progress/development-status.md`.
6. If a workflow or rule changed, update `CLAUDE.md`, the affected `.claude/skills/*/SKILL.md`
   and `.claude/agents/*.md`.

## Rules and constraints
- One fact in one place; link rather than copy.
- Write what the code does with file paths; "unknown" rather than guess.
- No secrets or customer data in documents.

## Expected output
Updated documents in the same branch as the change, or a docs-only branch.

## Quality checklist
- [ ] Every changed area's document updated
- [ ] Status dates current
- [ ] Decisions and progress pages updated
