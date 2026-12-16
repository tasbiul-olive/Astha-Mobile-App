import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api.dart';
import '../../core/money.dart';
import '../../core/open_web.dart';
import '../../core/session.dart';
import '../../core/theme.dart';
import '../../l10n/strings.dart';
import '../../widgets/common.dart';

class _Hit {
  _Hit(Map<String, dynamic> j)
      : type = '${j['type']}',
        id = '${j['id']}',
        href = '${j['href']}',
        title = '${j['title']}',
        detail = '${j['detail'] ?? ''}',
        amount = j['amount'] is num ? (j['amount'] as num).toDouble() : null;
  final String type, id, href, title, detail;
  final double? amount;
}

class _Group {
  _Group(Map<String, dynamic> j)
      : title = '${j['title']}',
        hits = [for (final h in (j['hits'] as List)) _Hit(h as Map<String, dynamic>)];
  final String title;
  final List<_Hit> hits;
}

/// One box for clients, numbers, PO, phones and cheques. Searches 300 ms after typing stops.
class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key});

  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  final _controller = TextEditingController();
  Timer? _debounce;
  String _q = '';
  bool _loading = false;
  Object? _error;
  List<_Group> _groups = [];
  int _seq = 0;

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _changed(String value) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () => _run(value.trim()));
  }

  Future<void> _run(String q) async {
    final seq = ++_seq;
    setState(() {
      _q = q;
      _error = null;
      if (q.length < 2) _groups = [];
      _loading = q.length >= 2;
    });
    if (q.length < 2) return;
    try {
      final json = await ref.read(apiProvider).get('search', query: {'q': q});
      if (seq != _seq || !mounted) return; // a newer search started
      setState(() {
        _groups = [for (final g in (json['groups'] as List)) _Group(g as Map<String, dynamic>)];
        _loading = false;
      });
    } catch (e) {
      if (seq != _seq || !mounted) return;
      setState(() {
        _error = ApiException.from(e);
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = ref.watch(trProvider);
    Widget body;
    if (_loading) {
      body = const Center(child: CircularProgressIndicator());
    } else if (_error != null) {
      body = ErrorView(error: _error!, onRetry: () => _run(_q), retryLabel: t('Try again'));
    } else if (_q.length < 2) {
      body = Center(child: Text(t('Type at least 2 letters or numbers.'), style: const TextStyle(color: AsthaColors.muted)));
    } else if (_groups.isEmpty) {
      body = Center(child: Text(t('Nothing found'), style: const TextStyle(color: AsthaColors.muted)));
    } else {
      body = ListView(
        padding: const EdgeInsets.all(16),
        children: [
          for (final g in _groups) ...[
            AppCard(
              title: '${t(g.title)} · ${g.hits.length}',
              child: Column(children: [
                for (final h in g.hits)
                  ListTile(
                    dense: true,
                    title: Text(h.title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                    subtitle: h.detail.isEmpty ? null : Text(h.detail),
                    trailing: h.amount == null ? null : Text(formatBdt(h.amount!), style: const TextStyle(fontWeight: FontWeight.w600)),
                    onTap: () => openOnWeb(h.href),
                  ),
              ]),
            ),
            const SizedBox(height: 12),
          ],
        ],
      );
    }
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0,
        title: TextField(
          controller: _controller,
          autofocus: true,
          onChanged: _changed,
          textInputAction: TextInputAction.search,
          onSubmitted: (v) => _run(v.trim()),
          decoration: InputDecoration(
            hintText: t('Search everything'),
            prefixIcon: const Icon(Icons.search),
            isDense: true,
            fillColor: AsthaColors.canvas,
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
          ),
        ),
        actions: const [SizedBox(width: 12)],
      ),
      body: body,
    );
  }
}
