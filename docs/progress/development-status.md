# Development status (mobile)

Status: 2026-12-24.

| Phase | What | State |
| --- | --- | --- |
| 1 | Login, Today, search, bell (React Native) | Merged (PR #2, 2026-12-17) |
| 2 | Quotations: by client, list, new, catalog, cost calculator, detail, lost, send, approve | Open PR #3 (needs web PR #22) |
| 3 | Jobs: list, work order and steps, new challan, new bill | Open PR #3 |
| 4 | Money: payments, cheques | Spec approved 2026-12-18. Built on branch `money-tab-build` (phone) and web branch `mobile-api-money` (API, on top of web PR 22); not merged, waiting for code review |
| 4b | Costs and reports: expenses, pay a supplier, suppliers, reports (admins) | Built on branch `costs-reports`, not merged; spec approved 2026-12-21; needs the web branch `mobile-api-costs` deployed. Not run on a device |
| 5 | Store release (EAS Build), push alerts, offline outbox | Spec on branch `release-push-offline`: scope answered 2026-12-24 (Q1–Q5), review Approve; task breakdown written; both wait for the owner's approval; nothing built |
| Later | Push notifications, fingerprint, Google sign-in, offline | Not started |
| AIDLC | Phase 1 knowledge base on branch `aidlc` | Written |
| AIDLC | Phase 2 standards, spec template, `CLAUDE.md` on branch `aidlc-phase-2` | Written |
| AIDLC | Phase 3: 13 skills in `.claude/skills/` on branch `aidlc-phase-3` | Written |
| AIDLC | Phase 4: six agents in `.claude/agents/` on branch `aidlc-phase-4` | Written, waiting for approval |
| AIDLC | Phases 5-7: workflow trial on a small feature, maintenance rules | Not started |

PR #1 (Flutter version) was closed without merging when the app moved to React Native.
