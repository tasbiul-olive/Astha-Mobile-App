import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api.dart';
import '../../core/session.dart';
import '../../core/theme.dart';
import '../../l10n/strings.dart';

/// Email and password login. The router moves to Today once it succeeds.
class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _busy = false;
  bool _show = false;
  String? _error;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    FocusScope.of(context).unfocus();
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref.read(authProvider.notifier).login(_email.text, _password.text);
    } catch (e) {
      if (mounted) setState(() => _error = ApiException.from(e).message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _note(String text) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));

  @override
  Widget build(BuildContext context) {
    final lang = ref.watch(languageProvider);
    final t = ref.watch(trProvider);
    return Scaffold(
      body: SafeArea(
        child: AutofillGroup(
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
              const SizedBox(height: 40),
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
              const SizedBox(height: 4),
              Text(t('Quotations, jobs and money in your pocket'), textAlign: TextAlign.center, style: const TextStyle(color: AsthaColors.muted)),
              const SizedBox(height: 28),
              TextField(
                controller: _email,
                decoration: InputDecoration(labelText: t('Email')),
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                textInputAction: TextInputAction.next,
                enabled: !_busy,
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _password,
                decoration: InputDecoration(
                  labelText: t('Password'),
                  suffixIcon: TextButton(onPressed: () => setState(() => _show = !_show), child: Text(t(_show ? 'Hide' : 'Show'))),
                ),
                obscureText: !_show,
                autofillHints: const [AutofillHints.password],
                onSubmitted: (_) => _submit(),
                enabled: !_busy,
              ),
              if (_error != null) ...[
                const SizedBox(height: 12),
                Text(_error!, style: const TextStyle(color: AsthaColors.danger)),
              ],
              const SizedBox(height: 20),
              FilledButton(
                onPressed: _busy ? null : _submit,
                child: _busy ? const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.5, color: Colors.white)) : Text(t('Log in')),
              ),
              const SizedBox(height: 12),
              OutlinedButton(
                style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(52)),
                onPressed: () => _note(t('Google login comes in the next update. Use your email and password for now.')),
                child: Text(t('Continue with Google')),
              ),
              TextButton(onPressed: () => _note(t('Reset your password on the website.')), child: Text(t('Forgot password?'))),
            ],
          ),
        ),
      ),
    );
  }
}
