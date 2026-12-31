# Development status (mobile)

Status: 2026-12-31.

| Phase | What | State |
| --- | --- | --- |
| 1 | Login, Today, search, bell (React Native) | Merged (PR #2, 2026-12-17) |
| 2 | Quotations: by client, list, new, catalog, cost calculator, detail, lost, send, approve | Open PR #3 (needs web PR #22) |
| 3 | Jobs: list, work order and steps, new challan, new bill | Open PR #3 |
| 4 | Money: payments, cheques | Spec approved 2026-12-18. Built on branch `money-tab-build` (phone) and web branch `mobile-api-money` (API, on top of web PR 22); not merged, waiting for code review |
| 4b | Costs and reports: expenses, pay a supplier, suppliers, reports (admins) | Built on branch `costs-reports`, not merged; spec approved 2026-12-21; needs the web branch `mobile-api-costs` deployed. Not run on a device |
| 5 | Store release (EAS Build), push alerts, offline outbox | Spec approved 2026-12-31. T-1 to T-22 built on branch `release-push-offline` (phone) and web branch `mobile-push` (on web PR #25); not merged; never run on a phone. Store release (T-23 to T-29) waits on the owner's Expo, Firebase and Play accounts, the live address and the merges |
| Later | Fingerprint lock, Google sign-in, bill photos and notes, iPhone release | Not started |
| AIDLC | Phase 1 knowledge base on branch `aidlc` | Written |
| AIDLC | Phase 2 standards, spec template, `CLAUDE.md` on branch `aidlc-phase-2` | Written |
| AIDLC | Phase 3: 13 skills in `.claude/skills/` on branch `aidlc-phase-3` | Written |
| AIDLC | Phase 4: six agents in `.claude/agents/` on branch `aidlc-phase-4` | Written, waiting for approval |
| AIDLC | Phases 5-7: workflow trial on a small feature, maintenance rules | Not started |

PR #1 (Flutter version) was closed without merging when the app moved to React Native.
