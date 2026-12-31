# Knowledge base: Astha mobile app

The single source of truth for how the phone app is built. Read the documents a task touches
before changing code; update them in the same pull request.

| Document | Read it when you… |
| --- | --- |
| [project-overview.md](project-overview.md) | are new, or need the big picture and branch state |
| [architecture.md](architecture.md) | add a screen, a call or a feature |
| [tech-stack.md](tech-stack.md) | add or upgrade a package, or touch `app.json` |
| [folder-structure.md](folder-structure.md) | decide where a new file goes |
| [api-documentation.md](api-documentation.md) | call the web app's mobile API |
| [authentication.md](authentication.md) | touch login, tokens, the sign-in gate or push alerts |
| [release.md](release.md) | make a build, change `app.json` or `eas.json`, or release to Google Play |
| [offline.md](offline.md) | touch saved data, the outbox or a form that saves offline |
| [known-issues.md](known-issues.md) | plan work |
| [coding-standards.md](coding-standards.md) | write or review code |
| [testing-standards.md](testing-standards.md) | add tests or check a phase |
| [git-conventions.md](git-conventions.md) | branch, commit or prepare a PR |
| [documentation-rules.md](documentation-rules.md) | write any document, or name a feature's files |

The backend lives in the web repository (`tasbiul-olive/astha-finance-management`): its
`docs/MOBILE_API.md` is the API contract, and its `docs/knowledge-base/` describes the server,
database and roles. This app has no database of its own.

Records: `../decisions/architecture-decisions.md`, `../progress/development-status.md`.
Feature work: `../templates/feature-spec-template.md`, then `../specifications/`, `../reviews/`,
`../task-breakdown/`, `../implementation/`. Agent instructions: `../../CLAUDE.md`.

Rules: write what the code does with file paths; say "unknown" rather than guess; one fact in one place.
