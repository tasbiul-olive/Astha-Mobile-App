import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/theme.dart';
import '../../l10n/strings.dart';

/// Login screen from the design. Calls the API from phase 1; for now it opens the tabs.
class LoginScreen extends ConsumerWidget {
  const LoginScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final lang = ref.watch(languageProvider);
    String t(String k) => tr(lang, k);
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
          children: [
            Align(
              alignment: Alignment.centerRight,
              child: OutlinedButton.icon(
                icon: const Icon(Icons.language, size: 18),
                label: Text(lang == 'bn' ? 'English' : 'বাংলা'),
                onPressed: () => ref.read(languageProvider.notifier).state = lang == 'bn' ? 'en' : 'bn',
              ),
            ),
            const SizedBox(height: 48),
            Center(
              child: Container(
                width: 72,
                height: 72,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: AsthaColors.brand, borderRadius: BorderRadius.circular(20)),
                child: const Text('A', style: TextStyle(color: Colors.white, fontSize: 34, fontWeight: FontWeight.w700)),
              ),
            ),
            const SizedBox(height: 12),
            const Text('Astha Business Manager', textAlign: TextAlign.center, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700)),
            const SizedBox(height: 32),
            TextField(decoration: InputDecoration(labelText: t('Email')), keyboardType: TextInputType.emailAddress),
            const SizedBox(height: 14),
            TextField(decoration: InputDecoration(labelText: t('Password')), obscureText: true),
            const SizedBox(height: 20),
            FilledButton(onPressed: () => context.go('/today'), child: Text(t('Log in'))),
            const SizedBox(height: 12),
            OutlinedButton(
              style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(52)),
              onPressed: () {},
              child: Text(t('Continue with Google')),
            ),
            TextButton(onPressed: () {}, child: Text(t('Forgot password?'))),
          ],
        ),
      ),
    );
  }
}
