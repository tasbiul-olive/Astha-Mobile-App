# Authentication (mobile)

Status: 2026-12-18. Server side: the web repo's `docs/knowledge-base/authentication.md`.

| Item | How | Where |
| --- | --- | --- |
| Login | Email and password, sent with the device name and platform; same lock rules as the website (5 wrong → 15 minutes) | `src/auth/store.ts`, `LoginScreen.tsx` |
| Tokens | 15-minute access token and 60-day rotating refresh token | from `auth/login` |
| Storage | Access token, refresh token and the signed-in user in `expo-secure-store` (keychain); never AsyncStorage | `src/auth/token-store.ts` |
| Start-up | `restore()`: signed in only if a user and refresh token are stored | `src/auth/store.ts` |
| Gate | `Stack.Protected` in `app/_layout.tsx`: signed out → login only | `app/_layout.tsx` |
| Refresh | Automatic on `token_expired`; one refresh at a time | `src/api/client.ts` |
| Sign-out | `auth/logout` revokes the device, then tokens and the query cache are cleared; also happens when refresh fails | `src/auth/store.ts` |
| Roles | From the server (`user.role`); the app only hides admin buttons, the server enforces | — |

Not built: Google sign-in, fingerprint unlock, push notifications.

Rules: never log tokens; never store them outside secure storage; a new signed-in route must go
inside `Stack.Protected`.
