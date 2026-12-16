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

   This keeps the files in `lib/` and only adds `android/` and `ios/`. Commit them.
4. `flutter pub get`
5. Run against the web app:
   - on your computer: `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000` (Android emulator) 
   - against the live site: `flutter run --dart-define=API_BASE_URL=https://YOUR-SITE.vercel.app`
6. `flutter test`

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
