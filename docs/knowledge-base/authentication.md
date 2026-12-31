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

Not built: Google sign-in, fingerprint unlock (both later, phase 5 answer Q5).

## Push alerts (phase 5)

| Item | How | Where |
| --- | --- | --- |
| Asking | once after the first login on a phone, the app's own "Get alerts on this phone?" screen; the system is asked only after "Turn on" | `src/push/AlertsIntroScreen.tsx`, `app/alerts-intro.tsx` |
| Token | Expo push token (`getExpoPushTokenAsync` with the EAS `projectId`), sent with the language to `PATCH devices/current`; sent again on login, language change and a new token | `src/push/register.ts` |
| Switch | "Alerts on this phone" in Notifications; off sends `pushToken: ""` | `NotificationsScreen.tsx` |
| Tap | from a closed, background or open app: marks the notice read and opens its `href` with `openHref` (only a website path) | `src/push/PushListener.tsx`, `push-logic.ts` |
| Sign-out | the website clears the token at `auth/logout`; the phone forgets what it sent, so the next login sends it again | `register.ts` |
| Sending | the website, after each new bell notice | web `src/lib/push.ts` |

Alerts need a development or store build (Expo Go can't receive them on Android) and the
Firebase file (`docs/knowledge-base/release.md`).

Rules: never log tokens; never store them outside secure storage; a new signed-in route must go
inside `Stack.Protected`.
