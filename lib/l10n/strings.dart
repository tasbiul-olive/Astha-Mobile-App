import 'package:flutter_riverpod/flutter_riverpod.dart';

/// 'en' or 'bn'. Saved on the phone in phase 1.
final languageProvider = StateProvider<String>((ref) => 'en');

/// English is the key, as in the web's t(): the Bangla comes from this map,
/// which is filled from the web's src/lib/i18n/bn.ts.
const Map<String, String> bn = {
  'Today': 'আজ',
  'Quotes': 'কোটেশন',
  'Jobs': 'কাজ',
  'Money': 'টাকা',
  'More': 'আরও',
  'Log in': 'লগ ইন',
  'Email': 'ইমেইল',
  'Password': 'পাসওয়ার্ড',
  'Continue with Google': 'Google দিয়ে চালিয়ে যান',
  'Forgot password?': 'পাসওয়ার্ড ভুলে গেছেন?',
  'Coming soon': 'শীঘ্রই আসছে',
};

String tr(String lang, String key) => lang == 'bn' ? (bn[key] ?? key) : key;
