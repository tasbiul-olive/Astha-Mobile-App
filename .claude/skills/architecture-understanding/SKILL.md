---
name: architecture-understanding
description: "Explain how a part of the Astha mobile app works end to end (route, screen, hook, endpoint, web route, server action) before changing or specifying it. Use when a task touches an area you have not read yet, or a spec needs the current flow."
---

# Architecture understanding

## Purpose
Trace one area through every layer so a change fits the existing design.

## When to use
- Before writing a spec or task breakdown for an area.
- Before changing a screen, hook, endpoint or the sign-in gate.

## Required context
- `docs/knowledge-base/architecture.md`, `folder-structure.md`, `api-documentation.md`, `authentication.md`.
- `docs/decisions/architecture-decisions.md` (M-ADR-001 to 005).

## Steps
1. Find the route in `app/` and the screen it renders in `src/features/<area>/`.
2. Find the hooks (`use-<area>.ts`), their `qk` keys and the `endpoints` functions they call.
3. Find each call's answer type in `src/api/types.ts`.
4. In the web repo, find the route under `src/app/api/m/v1/` and the helper in `src/lib/mobile/`;
   for writes, the website server action it runs through `runAsUser`.
5. Note admin-only fields the server leaves out, and which `refreshSales()`/invalidation follows writes.
6. Write the flow as numbered steps, like "Flow of a write" in `architecture.md`.

## Rules and constraints
- Do not assume: open each file you name.
- The server decides business rules; record where the rule lives on the web side.

## Expected output
A flow description (route → screen → hook → endpoint → web route → action), the types and keys
involved, and the constraints a change must respect.

## Quality checklist
- [ ] Every layer named with a file path
- [ ] Admin-only data and role checks located on the server
- [ ] Cache invalidation after writes noted
