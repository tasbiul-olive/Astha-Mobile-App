import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/session.dart';
import '../../core/theme.dart';
import '../../l10n/strings.dart';
import '../../widgets/common.dart';

class MoreScreen extends ConsumerWidget {
  const MoreScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = ref.watch(trProvider);
    final lang = ref.watch(languageProvider);
    final user = ref.watch(authProvider).user;
    final initials = (user?.name ?? '?').trim().split(RegExp(r'\s+')).take(2).map((w) => w.isEmpty ? '' : w[0].toUpperCase()).join();
    return Scaffold(
      appBar: AppBar(title: Text(t('More'))),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          AppCard(
            child: ListTile(
              leading: CircleAvatar(backgroundColor: AsthaColors.brand, foregroundColor: Colors.white, child: Text(initials)),
              title: Text(user?.name ?? '', style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text('${t(user?.isAdmin == true ? 'Admin' : 'Staff')} · ${user?.email ?? ''}'),
            ),
          ),
          const SizedBox(height: 12),
          Text(t('Language'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AsthaColors.muted)),
          const SizedBox(height: 6),
          SegmentedButton<String>(
            segments: const [ButtonSegment(value: 'en', label: Text('English')), ButtonSegment(value: 'bn', label: Text('বাংলা'))],
            selected: {lang},
            onSelectionChanged: (s) => ref.read(languageProvider.notifier).state = s.first,
          ),
          const SizedBox(height: 24),
          OutlinedButton.icon(
            icon: const Icon(Icons.logout),
            label: Text(t('Log out')),
            style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(48), foregroundColor: AsthaColors.danger),
            onPressed: () => ref.read(authProvider.notifier).logout(),
          ),
        ],
      ),
    );
  }
}
