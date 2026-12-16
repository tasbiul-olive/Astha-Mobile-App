import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/theme.dart';
import '../l10n/strings.dart';

/// Stand-in for a tab until its phase is built.
class PlaceholderScreen extends ConsumerWidget {
  const PlaceholderScreen({super.key, required this.title, required this.phase});
  final String title;
  final int phase;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final lang = ref.watch(languageProvider);
    return Scaffold(
      appBar: AppBar(title: Text(tr(lang, title))),
      body: Center(
        child: Text('${tr(lang, 'Coming soon')} · phase $phase', style: const TextStyle(color: AsthaColors.muted)),
      ),
    );
  }
}
