import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/theme.dart';
import 'l10n/strings.dart';
import 'router.dart';

class AsthaApp extends ConsumerWidget {
  const AsthaApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final lang = ref.watch(languageProvider);
    return MaterialApp.router(
      title: 'Astha Business Manager',
      debugShowCheckedModeBanner: false,
      theme: buildTheme(bangla: lang == 'bn'),
      routerConfig: ref.watch(routerProvider),
      locale: Locale(lang),
      supportedLocales: const [Locale('en'), Locale('bn')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
    );
  }
}
