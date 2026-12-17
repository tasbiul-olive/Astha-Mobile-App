# Tech stack (mobile)

Status: 2026-12-18, from `package.json`, `app.json`, `tsconfig.json`.

| Package | Version | Role |
| --- | --- | --- |
| `expo` | `~58.0.0` | SDK, build and run tools |
| `react-native` | `~0.88.0` | Native UI |
| `react` | `19.3.0` | UI |
| `expo-router` | `*` | File-based screens in `app/`; `Stack.Protected` sign-in gate; typed routes on |
| `@tanstack/react-query` | `^5.62.0` | Server data: cache, refetch, retries (`staleTime` 30 s) |
| `zustand` | `^5.0.2` | Sign-in state; chosen language (persisted) |
| `expo-secure-store` | `*` | Tokens and the signed-in user, in the phone's keychain |
| `@react-native-async-storage/async-storage` | `*` | Language choice |
| `expo-device`, `expo-constants`, `expo-linking`, `expo-web-browser`, `expo-status-bar` | `*` | Device name at login, links, opening web pages |
| `react-native-safe-area-context`, `react-native-screens`, `@expo/vector-icons` | `*` | Layout, navigation, icons |
| `typescript` | `~5.9.0` | Strict TypeScript; alias `@/*` → `src/*` |
| `jest`, `jest-expo` | `^29.7` / `*` | Tests in `__tests__/` |
| `eslint`, `eslint-config-expo` | `^9` / `*` | `expo lint` |

`*` versions are meant to be pinned with `npx expo install --fix` (known issue M2).

## Configuration

| Item | Where | Notes |
| --- | --- | --- |
| API address | `.env` → `EXPO_PUBLIC_API_URL` (see `.env.example`) | Default `http://10.0.2.2:3000` (Android emulator to a local web app). `EXPO_PUBLIC_` values are built into the app, so never put a secret there |
| App identity | `app.json` | Name "Astha", scheme `astha`, id `com.astha.businessmanager`, portrait, light |
| Native folders | not committed (`/ios`, `/android` in `.gitignore`) | Made by `npx expo prebuild` if ever needed |

## Scripts

`npm start` / `android` / `ios` (Expo), `npm run typecheck`, `npm run lint`, `npm test`,
`npm run check` (all three), `npm run sync:bn -- ../astha-finance-management` (copies the web
app's `bn.ts` and `costing.ts`).
