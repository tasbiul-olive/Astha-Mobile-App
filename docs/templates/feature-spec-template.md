# Feature spec: <Feature name>

- **File:** `docs/specifications/<feature>.md` (kebab-case, the same name is used for the review,
  task breakdown, implementation log, code review and branch)
- **Status:** Draft | In review | Approved | Changed after approval (say what and why)
- **Author / date:**
- **Approved by / date:**
- **Mobile phase:** (from `docs/progress/development-status.md`)
- **Original request:** (the owner's words, quoted)

Write "unknown" where the information is missing and list it under 14. Do not invent API calls,
fields or rules: check the web repo's `docs/MOBILE_API.md` and code first.

## 1. Feature overview
What the feature is, who uses it (admin, staff), and what it replaces (for example a web page that
the phone opens today).

## 2. Business requirements
Why Astha needs it; the business outcome; how success is seen.

## 3. Functional requirements
Numbered, testable statements: `FR-1 The Money tab lists payments received this month, newest first.`

## 4. Non-functional requirements
Speed on a slow mobile connection, list sizes and paging, Bangla and English, Android and iPhone,
accessibility (text size, labels), offline behaviour (today: needs the network).

## 5. User flows
Step by step for each flow, with the screens and routes involved (`app/...`), including back and cancel.

## 6. UI/UX requirements
Screens and components from `src/ui` / `src/ui/forms`; loading, error and empty states; what admins
see that staff do not; link to the design canvas if a screen is in it.

## 7. API requirements
For each call: method and path under `/api/m/v1`, request, answer type, errors (`code`) and how the
app reacts. Mark each as **exists** (with the web file) or **new, web-repo change needed**.
New `endpoints` functions, `types.ts` types and `qk` keys.

## 8. Database changes
The phone has no database. List web-side Prisma changes the feature needs, or "none".

## 9. Validation rules
Field rules on the phone (required, number format, dates) and the matching server rules. The server
is the final check; the phone only helps the user.

## 10. Error handling
Offline, `token_expired`/`signed_out`, `admin_only`, `invalid`, `cannot_send`, server errors: what
the user sees and whether the form is kept.

## 11. Security considerations
Admin-only data (left out by the server), who may do each action, tokens, links opened, anything
shared by WhatsApp or email.

## 12. Edge cases
Empty lists, very large amounts (lakh/crore), partial payments, cancelled records, a record changed
on the website meanwhile, slow network, Bangla text length.

## 13. Acceptance criteria
Checklist a reviewer can tick, each traceable to an FR:
- [ ] AC-1 (FR-1) …

## 14. Dependencies and constraints
Web PRs or deploys needed, packages to add (with reason), known issues touched, open questions for
the owner.
