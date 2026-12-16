import 'package:go_router/go_router.dart';

import 'features/auth/login_screen.dart';
import 'features/jobs/jobs_screen.dart';
import 'features/money/money_screen.dart';
import 'features/more/more_screen.dart';
import 'features/quotes/quotes_screen.dart';
import 'features/today/today_screen.dart';
import 'widgets/app_shell.dart';

/// Login, then five tabs. Each tab keeps its own back stack.
final router = GoRouter(
  initialLocation: '/login',
  routes: [
    GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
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
);
