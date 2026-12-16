import 'package:flutter_riverpod/flutter_riverpod.dart';

/// 'en' or 'bn'.
final languageProvider = StateProvider<String>((ref) => 'en');

/// English is the key, as in the web's t(). The Bangla is copied from the web's
/// src/lib/i18n/bn.ts so both apps use the same words. `{x}` is filled by tr(..., {'x': ...}).
const Map<String, String> bn = {
  // Tabs
  'Today': 'আজ',
  'Quotes': 'কোটেশন',
  'Jobs': 'কাজ',
  'Money': 'টাকা',
  'More': 'আরও',
  // Login
  'Log in': 'লগ ইন',
  'Email': 'ইমেইল',
  'Password': 'পাসওয়ার্ড',
  'Show': 'দেখান',
  'Hide': 'লুকান',
  'Continue with Google': 'Google দিয়ে চালিয়ে যান',
  'Forgot password?': 'পাসওয়ার্ড ভুলে গেছেন?',
  'Reset your password on the website.': 'ওয়েবসাইটে পাসওয়ার্ড রিসেট করুন।',
  'Google login comes in the next update. Use your email and password for now.': 'Google লগইন পরের আপডেটে আসবে। এখন ইমেইল ও পাসওয়ার্ড ব্যবহার করুন।',
  'Quotations, jobs and money in your pocket': 'কোটেশন, কাজ আর টাকার হিসাব আপনার পকেটে',
  // Today
  'Good morning, {name}': 'শুভ সকাল, {name}',
  'Good afternoon, {name}': 'শুভ অপরাহ্ন, {name}',
  'Good evening, {name}': 'শুভ সন্ধ্যা, {name}',
  'To collect': 'আদায় বাকি',
  'Cheques in hand': 'হাতে চেক',
  'In accounts': 'অ্যাকাউন্টে',
  '{n} things need you today': 'আজ {n}টি কাজ আপনার অপেক্ষায়',
  'Nothing needs you today': 'আজ আপনার জন্য কিছু বাকি নেই',
  'Waiting for your approval': 'আপনার অনুমোদনের অপেক্ষায়',
  'Follow-ups due': 'ফলো-আপের সময় হয়েছে',
  'Cheques to deposit or check': 'জমা বা যাচাইয়ের চেক',
  'Deliveries due (no challan yet)': 'ডেলিভারির সময় (এখনো চালান নেই)',
  'Bills overdue': 'মেয়াদ পেরোনো বিল',
  'Quotations expiring this week': 'এই সপ্তাহে মেয়াদ শেষ হওয়া কোটেশন',
  'Advances asked, not received': 'চাওয়া অগ্রিম, পাওয়া যায়নি',
  'Supplier bills to pay': 'পরিশোধের সরবরাহকারী বিল',
  'Clients over their credit limit': 'ক্রেডিট সীমা ছাড়ানো ক্লায়েন্ট',
  '{n} days late': '{n} দিন দেরি',
  'today': 'আজ',
  'in {n} days': '{n} দিন পরে',
  'Opens on the phone in a later update. Open it on the website for now.': 'ফোনে পরের আপডেটে খুলবে। এখন ওয়েবসাইটে খুলুন।',
  // Search and bell
  'Search': 'খুঁজুন',
  'Search everything': 'সবকিছু খুঁজুন',
  'Type at least 2 letters or numbers.': 'অন্তত ২টি অক্ষর বা সংখ্যা লিখুন।',
  'Nothing found': 'কিছু পাওয়া যায়নি',
  'Clients': 'ক্লায়েন্ট',
  'Quotations': 'কোটেশন',
  'Work orders': 'ওয়ার্ক অর্ডার',
  'Bills': 'বিল',
  'Payments': 'পেমেন্ট',
  'Cheques': 'চেক',
  'Suppliers': 'সরবরাহকারী',
  'Products': 'পণ্য',
  'Letters': 'চিঠি',
  'Notifications': 'নোটিফিকেশন',
  'Mark all read': 'সব পড়া হয়েছে',
  'No notifications yet': 'এখনো কোনো নোটিফিকেশন নেই',
  // More
  'Language': 'ভাষা',
  'Log out': 'লগআউট',
  'Admin': 'অ্যাডমিন',
  'Staff': 'স্টাফ',
  // General
  'Try again': 'আবার চেষ্টা করুন',
  'Coming soon': 'শীঘ্রই আসছে',
};

String tr(String lang, String key, [Map<String, Object> vars = const {}]) {
  var s = lang == 'bn' ? (bn[key] ?? key) : key;
  vars.forEach((k, v) => s = s.replaceAll('{$k}', '$v'));
  return s;
}

/// For widgets: `final t = ref.watch(trProvider);` then `t('Today')`.
final trProvider = Provider<String Function(String, [Map<String, Object>])>((ref) {
  final lang = ref.watch(languageProvider);
  return (String key, [Map<String, Object> vars = const {}]) => tr(lang, key, vars);
});
