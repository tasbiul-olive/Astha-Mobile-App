import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/money.dart';
import '../../core/open_web.dart';
import '../../core/session.dart';
import '../../core/theme.dart';
import '../../l10n/strings.dart';
import '../../widgets/common.dart';
import 'today_data.dart';

const _monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const _daysEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

class TodayScreen extends ConsumerWidget {
  const TodayScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = ref.watch(trProvider);
    final user = ref.watch(authProvider).user;
    final today = ref.watch(todayProvider);
    final unread = ref.watch(unreadProvider).valueOrNull ?? 0;
    final now = DateTime.now();
    final hello = now.hour < 12 ? 'Good morning, {name}' : (now.hour < 17 ? 'Good afternoon, {name}' : 'Good evening, {name}');
    final firstName = (user?.name ?? '').split(' ').first;

    Future<void> reload() async {
      ref.invalidate(todayProvider);
      ref.invalidate(unreadProvider);
      await ref.read(todayProvider.future);
    }

    return Scaffold(
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: reload,
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
            children: [
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('${_daysEn[now.weekday - 1]} ${now.day} ${_monthsEn[now.month - 1]}', style: const TextStyle(fontSize: 13, color: AsthaColors.muted)),
                        const SizedBox(height: 2),
                        Text(t(hello, {'name': firstName}), style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
                      ],
                    ),
                  ),
                  RoundIconButton(icon: Icons.search, tooltip: t('Search'), onPressed: () => context.push('/search')),
                  const SizedBox(width: 8),
                  RoundIconButton(
                    icon: Icons.notifications_outlined,
                    tooltip: t('Notifications'),
                    badge: unread,
                    onPressed: () async {
                      await context.push('/notifications');
                      ref.invalidate(unreadProvider);
                    },
                  ),
                ],
              ),
              const SizedBox(height: 14),
              today.when(
                loading: () => const Padding(padding: EdgeInsets.only(top: 80), child: Center(child: CircularProgressIndicator())),
                error: (e, _) => ErrorView(error: e, onRetry: () => ref.invalidate(todayProvider), retryLabel: t('Try again')),
                data: (d) => _TodayBody(data: d),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _TodayBody extends ConsumerWidget {
  const _TodayBody({required this.data});
  final TodayData data;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = ref.watch(trProvider);
    final tiles = <Widget>[
      StatTile(label: t('To collect'), value: formatBdtShort(data.toCollect), dark: true),
      StatTile(label: t('Cheques in hand'), value: formatBdtShort(data.chequesInHand)),
      if (data.inAccounts != null) StatTile(label: t('In accounts'), value: formatBdtShort(data.inAccounts!)),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(children: [for (var i = 0; i < tiles.length; i++) ...[if (i > 0) const SizedBox(width: 8), Expanded(child: tiles[i])]]),
        const SizedBox(height: 16),
        Text(
          data.needsYou == 0 ? t('Nothing needs you today') : t('{n} things need you today', {'n': data.needsYou}),
          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AsthaColors.muted),
        ),
        for (final s in data.sections) ...[
          const SizedBox(height: 12),
          AppCard(
            title: '${t(s.title)} · ${s.items.length}',
            titleColor: s.key == 'overdueBills' ? AsthaColors.danger : (s.key == 'approvals' ? AsthaColors.amber : null),
            child: Column(children: [
              for (var i = 0; i < s.items.length; i++) _ItemRow(item: s.items[i], last: i == s.items.length - 1),
            ]),
          ),
        ],
      ],
    );
  }
}

class _ItemRow extends ConsumerWidget {
  const _ItemRow({required this.item, required this.last});
  final TodayItem item;
  final bool last;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final t = ref.watch(trProvider);
    final when = switch (item.whenLabel) {
      'late' => t('{n} days late', {'n': item.whenDays ?? 0}),
      'today' => t('today'),
      'soon' => t('in {n} days', {'n': item.whenDays ?? 0}),
      _ => null,
    };
    final sub = [item.detail, if (item.amount != null) formatBdt(item.amount!), if (when != null) when].where((x) => x.isNotEmpty).join(' · ');

    Future<void> open() async {
      final ok = await openOnWeb(item.href);
      if (!ok && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(t('Opens on the phone in a later update. Open it on the website for now.'))));
      }
    }

    return InkWell(
      onTap: open,
      child: Container(
        padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
        decoration: BoxDecoration(border: last ? null : const Border(bottom: BorderSide(color: Color(0xFFEEF0EC)))),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(item.title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                  if (sub.isNotEmpty) ...[
                    const SizedBox(height: 2),
                    Text(sub, style: TextStyle(fontSize: 12, color: item.whenLabel == 'late' ? AsthaColors.danger : AsthaColors.muted)),
                  ],
                ],
              ),
            ),
            if (item.action.isNotEmpty) ...[
              const SizedBox(width: 10),
              OutlinedButton(
                onPressed: open,
                style: OutlinedButton.styleFrom(
                  minimumSize: const Size(0, 36),
                  foregroundColor: AsthaColors.brand,
                  side: const BorderSide(color: AsthaColors.brand),
                  shape: const StadiumBorder(),
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                ),
                child: Text(t(item.action)),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
