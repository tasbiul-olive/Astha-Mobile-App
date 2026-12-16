import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/session.dart';

double _d(Object? v) => v is num ? v.toDouble() : 0;

class TodayItem {
  TodayItem.fromJson(Map<String, dynamic> j)
      : key = '${j['key']}',
        title = '${j['title']}',
        detail = '${j['detail'] ?? ''}',
        amount = j['amount'] is num ? (j['amount'] as num).toDouble() : null,
        whenDays = j['when'] is Map ? ((j['when'] as Map)['days'] as num).toInt() : null,
        whenLabel = j['when'] is Map ? '${(j['when'] as Map)['label']}' : null,
        href = '${j['href']}',
        action = '${j['action'] ?? ''}';

  final String key;
  final String title;
  final String detail;
  final double? amount;
  final int? whenDays;
  /// late, today or soon.
  final String? whenLabel;
  final String href;
  final String action;
}

class TodaySection {
  TodaySection.fromJson(Map<String, dynamic> j)
      : key = '${j['key']}',
        title = '${j['title']}',
        items = [for (final i in (j['items'] as List)) TodayItem.fromJson(i as Map<String, dynamic>)];
  final String key;
  final String title;
  final List<TodayItem> items;
}

class TodayData {
  TodayData.fromJson(Map<String, dynamic> j)
      : toCollect = _d((j['summary'] as Map)['toCollect']),
        chequesInHand = _d(((j['summary'] as Map)['chequesInHand'] as Map)['amount']),
        chequesCount = (((j['summary'] as Map)['chequesInHand'] as Map)['count'] as num).toInt(),
        inAccounts = (j['summary'] as Map)['inAccounts'] is num ? _d((j['summary'] as Map)['inAccounts']) : null,
        sections = [for (final s in (j['sections'] as List)) TodaySection.fromJson(s as Map<String, dynamic>)],
        needsYou = (j['needsYou'] as num).toInt();

  final double toCollect;
  final double chequesInHand;
  final int chequesCount;
  /// Null for staff: the server does not send it.
  final double? inAccounts;
  final List<TodaySection> sections;
  final int needsYou;
}

final todayProvider = FutureProvider.autoDispose<TodayData>((ref) async {
  final json = await ref.watch(apiProvider).get('today');
  return TodayData.fromJson(json);
});

final unreadProvider = FutureProvider.autoDispose<int>((ref) async {
  final json = await ref.watch(apiProvider).get('me');
  return (json['unreadNotifications'] as num).toInt();
});
