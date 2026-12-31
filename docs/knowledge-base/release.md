# Release (mobile)

Status: 2026-12-31. How the app is built for phones and sent to Google Play. Only the owner
sends a build to the store (`eas submit`) or changes `app.json` identity, signing or store
settings (`CLAUDE.md` rules 12 and 15).

## What has to exist first (owner)

| Item | Why | Where it goes |
| --- | --- | --- |
| Expo account and an EAS project for `astha-business-manager` | builds, push tokens | `eas init` adds `extra.eas.projectId` and `owner` to `app.json` |
| Firebase project under Astha's Google account, Android app `com.astha.businessmanager` | Android push goes through Firebase Cloud Messaging | `google-services.json` as the EAS file variable `GOOGLE_SERVICES_JSON` (all environments); the FCM V1 service account key uploaded in `eas credentials` (Android → push) |
| Google Play Console developer account in Astha's name | the store | owner's own |
| The live website address | the app calls `<address>/api/m/v1` | EAS environment variable `EXPO_PUBLIC_API_URL` (plain text) in `preview` and `production` |
| Optional: Expo "enhanced push security" | only Astha's server can send to its phones | turn on in the Expo project; put the access token in Vercel as `EXPO_ACCESS_TOKEN` (server only, never in the app) |

Apple Developer Program and the App Store come later (phase 5 answer Q3); the iPhone code paths
are written but no iPhone build is made.

## Builds (`eas.json`)

| Profile | Makes | Address | Use |
| --- | --- | --- | --- |
| `development` | an APK with the developer menu (`expo-dev-client`) | your computer's `.env`, with `npx expo start` | trying changes, and push alerts, on a real Android phone (Expo Go can't receive push) |
| `preview` | an installable APK, shared by link | the live website | checking a release before the store |
| `production` | an Android App Bundle; build number raised by EAS (`appVersionSource: remote`) | the live website | Google Play |

```
npm run check                                  # must pass first
npx eas-cli build --profile development --platform android
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile production --platform android
npx eas-cli submit --profile production --platform android   # owner only: Play's internal testing track, as a draft
```

`app.config.ts` reads `app.json` and adds only `android.googleServicesFile` from
`GOOGLE_SERVICES_JSON`. Signing keys are made and kept by EAS (Play App Signing); never commit a
keystore, `google-services.json` or any key (`.gitignore` lists them).

## Before each release

1. The website is deployed with every change this build calls (`npm run db:deploy` run).
2. `npm run check` passes.
3. A `preview` build is installed on a real Android phone and every tab is tried, signed in as an
   admin and as staff; alerts arrive and open the right screen; with the network off the app
   opens, shows the offline bar, and a payment saved offline is sent once the network is back.
4. The owner approves and runs `eas submit`.

## Google Play

- First release: the internal (or closed) testing track, admins only, for two weeks (answer Q3);
  then everyone. As Google's rules stood in 2025, a new **personal** developer account must run a
  closed test with at least 12 testers for 14 days before publishing to everyone; an
  **organisation** account doesn't. Check the current rule in the Console.
- The owner fills in and confirms: store listing (English and Bangla), screenshots, Data safety,
  content rating, target audience, privacy policy address (the website's `/privacy`), and App
  access (a separate test user on the live site for Google's reviewers, never a real person's
  login).

## Alerts on the lock screen

Alerts show the bell's title and body (client names, amounts) on the lock screen. Each user can
hide alert content there in Android's settings (Notifications → lock screen).
