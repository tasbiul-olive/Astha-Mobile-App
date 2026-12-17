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
| [authentication.md](authentication.md) | touch login, tokens or the sign-in gate |
| [known-issues.md](known-issues.md) | plan work |

The backend lives in the web repository (`tasbiul-olive/astha-finance-management`): its
`docs/MOBILE_API.md` is the API contract, and its `docs/knowledge-base/` describes the server,
database and roles. This app has no database of its own.

Records: `../decisions/architecture-decisions.md`, `../progress/development-status.md`.

Rules: write what the code does with file paths; say "unknown" rather than guess; one fact in one place.
