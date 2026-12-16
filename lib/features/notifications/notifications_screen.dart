import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/open_web.dart';
import '../../core/session.dart';
import '../../core/theme.dart';
import '../../l10n/strings.dart';
import '../../widgets/common.dart';

class Notice {
  Notice(Map<String, dynamic> j)
      : id = '${j['id']}',
        kind = '${j['kind']}',
        title = '${j['title']}',
        body = j['body'] as String?,
        href = j['href'] as String?,
        createdAt = DateTime.parse('${j['createdAt']}').toLocal(),
        read = j['read'] == true;
  final String id, kind, title;
  final String? body, href;
  final DateTime createdAt;
  final bool read;
}

final noticesProvider = FutureProvider.autoDispose<List<Notice>>((ref) async {
  final json = await ref.watch(apiProvider).get('notifications');
  return [for (final n in (json['items'] as List)) Notice(n as Map<String, dynamic>)];
});

String _ago(DateTime d) {
  final diff = DateTime.now().difference(d);
  if (diff.inMinutes < 1) return 'now';
  if (diff.inMinutes < 60) return '${diff.inMinutes} min';
  if (diff.inHours < 24) return '${diff.inHours} h';
  return '${d.day}/${d.month}/${d.year}';
}

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = ref.watch(trProvider);
    final notices = ref.watch(noticesProvider);

    Future<void> markAll() async {
      await ref.read(apiProvider).post('notifications/read');
      ref.invalidate(noticesProvider);
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(t('Notifications')),
        actions: [TextButton(onPressed: markAll, child: Text(t('Mark all read')))],
      ),
      body: notices.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => ErrorView(error: e, onRetry: () => ref.invalidate(noticesProvider), retryLabel: t('Try again')),
        data: (list) => list.isEmpty
            ? Center(child: Text(t('No notifications yet'), style: const TextStyle(color: AsthaColors.muted)))
            : RefreshIndicator(
                onRefresh: () async => ref.invalidate(noticesProvider),
                child: ListView.separated(
                  itemCount: list.length,
                  separatorBuilder: (_, __) => const Divider(height: 1, color: Color(0xFFEEF0EC)),
                  itemBuilder: (context, i) {
                    final n = list[i];
                    return ListTile(
                      tileColor: n.read ? Colors.white : const Color(0xFFF9FCFA),
                      leading: CircleAvatar(
                        backgroundColor: n.kind == 'cheque' ? const Color(0xFFFDECEA) : AsthaColors.brandTint,
                        foregroundColor: n.kind == 'cheque' ? AsthaColors.danger : AsthaColors.brand,
                        child: Icon(_icon(n.kind), size: 20),
                      ),
                      title: Text(n.title, style: TextStyle(fontWeight: n.read ? FontWeight.w500 : FontWeight.w700)),
                      subtitle: Text([if (n.body != null) n.body!, _ago(n.createdAt)].join('\n')),
                      isThreeLine: n.body != null,
                      trailing: n.read ? null : const Icon(Icons.circle, size: 8, color: AsthaColors.brand),
                      onTap: () async {
                        await ref.read(apiProvider).post('notifications/read', body: {'ids': [n.id]});
                        ref.invalidate(noticesProvider);
                        if (n.href != null) await openOnWeb(n.href!);
                      },
                    );
                  },
                ),
              ),
      ),
    );
  }

  static IconData _icon(String kind) => switch (kind) {
        'won' => Icons.check,
        'payment' => Icons.account_balance_wallet_outlined,
        'cheque' => Icons.warning_amber_rounded,
        'delivery' => Icons.local_shipping_outlined,
        'approval' => Icons.description_outlined,
        'followup' => Icons.event_outlined,
        'overdue' => Icons.receipt_long_outlined,
        _ => Icons.notifications_outlined,
      };
}
