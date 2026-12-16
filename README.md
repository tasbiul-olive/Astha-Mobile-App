# Astha Business Manager: mobile app

Flutter app for Android and iPhone. It works on the same data as the web app
(`astha-finance-management`) through its mobile API at `/api/m/v1`.

- Design: https://claude.ai/artifact/DRUWXC3hMdLnaYYo9WSmrN
- Plan: https://claude.ai/artifact/Lthr7UpbdSyZwEyrZ29GvG

## First-time setup (once, on your computer)

1. Install Flutter (stable) and Android Studio: https://docs.flutter.dev/get-started/install
2. Clone this repository and open a terminal in it.
3. Add the Android and iPhone project folders:

   ```
   flutter create --org com.astha --project-name astha_mobile --platforms android,ios .
   ```

   This keeps the files in `lib/` and only adds `android/` and `ios/`. Then, once:
   - In `android/app/src/main/AndroidManifest.xml`, add
     `<uses-permission android:name="android.permission.INTERNET"/>` above `<application`
     (Flutter only adds it for debug builds).
   - To test against `http://` on your own computer, add
     `android:usesCleartextTraffic="true"` to `<application` in
     `android/app/src/debug/AndroidManifest.xml`. Not needed for the live `https://` site.

   Commit the new folders.
4. `flutter pub get`
5. Run against the web app:
   - on your computer: `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000` (Android emulator) 
   - against the live site: `flutter run --dart-define=API_BASE_URL=https://YOUR-SITE.vercel.app`
6. `flutter test`

## What works now

- Login with email and password (Google login comes later), kept on the phone in
  secure storage; tokens refresh by themselves; Log out in More.
- Today: the money tiles and every Today section from the web, pull down to refresh.
- Search and the bell (Notifications, Mark all read).
- Bangla / English switch on the login screen and in More.
- Tapping a record opens it on the website until its phone screen is built (phases 2–4).

Needs the web app's mobile API (web repo PR "Mobile API v1") deployed, and
`npm run db:deploy` run once.

## Layout

```
lib/
  core/       theme (web colours), money (৳ with lakh grouping), API client
  l10n/       English is the key, Bangla from the web's bn.ts
  widgets/    tab bar shell and shared parts
  features/   today, quotes, jobs, money, more, auth
```

## Phases

0. Mobile API in the web repo
1. Login, Today, search, bell, push, Bangla
2. Quotations
3. Jobs: work orders, challans, bills
4. Money: payments, cheques, costs, cash, reports
5. Store release
