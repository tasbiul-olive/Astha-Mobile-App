import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'core/session.dart';
import 'features/auth/login_screen.dart';
import 'features/jobs/jobs_screen.dart';
import 'features/money/money_screen.dart';
import 'features/more/more_screen.dart';
import 'features/notifications/notifications_screen.dart';
import 'features/quotes/quotes_screen.dart';
import 'features/search/search_screen.dart';
import 'features/today/today_screen.dart';
import 'widgets/app_shell.dart';

/// Login, then five tabs. Each tab keeps its own back stack.
/// Signed out → always the login screen; signed in → never the login screen.
final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier<int>(0);
  ref.listen<AuthState>(authProvider, (_, __) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    initialLocation: '/today',
    refreshListenable: refresh,
    redirect: (context, state) {
      final status = ref.read(authProvider).status;
      final atLogin = state.matchedLocation == '/login';
      if (status == AuthStatus.checking) return state.matchedLocation == '/splash' ? null : '/splash';
      if (status == AuthStatus.signedOut) return atLogin ? null : '/login';
      if (atLogin || state.matchedLocation == '/splash') return '/today';
      return null;
    },
    routes: [
      GoRoute(path: '/splash', builder: (c, s) => const Scaffold(body: Center(child: CircularProgressIndicator()))),
      GoRoute(path: '/login', builder: (c, s) => const LoginScreen()),
      GoRoute(path: '/search', builder: (c, s) => const SearchScreen()),
      GoRoute(path: '/notifications', builder: (c, s) => const NotificationsScreen()),
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => AppShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/today', builder: (c, s) => const TodayScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/quotes', builder: (c, s) => const QuotesScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/jobs', builder: (c, s) => const JobsScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/money', builder: (c, s) => const MoneyScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/more', builder: (c, s) => const MoreScreen())]),
        ],
      ),
    ],
    debugLogDiagnostics: kDebugMode,
  );
});
