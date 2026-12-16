import 'package:flutter/material.dart';

import '../core/api.dart';
import '../core/theme.dart';

/// White card with a thin border, as in the design.
class AppCard extends StatelessWidget {
  const AppCard({super.key, required this.child, this.title, this.titleColor});
  final Widget child;
  final String? title;
  final Color? titleColor;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AsthaColors.line),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (title != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 12, 14, 2),
              child: Text(title!, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: titleColor ?? AsthaColors.ink)),
            ),
          child,
        ],
      ),
    );
  }
}

/// Small number tile (To collect, Cheques in hand…).
class StatTile extends StatelessWidget {
  const StatTile({super.key, required this.label, required this.value, this.dark = false});
  final String label;
  final String value;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final fg = dark ? Colors.white : AsthaColors.ink;
    return Container(
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
      decoration: BoxDecoration(
        color: dark ? AsthaColors.brand : Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: dark ? AsthaColors.brand : AsthaColors.line),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, color: dark ? Colors.white70 : AsthaColors.muted)),
          const SizedBox(height: 4),
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text(value, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: fg, fontFeatures: const [FontFeature.tabularFigures()])),
          ),
        ],
      ),
    );
  }
}

/// Error with a retry button, for any screen that loads from the API.
class ErrorView extends StatelessWidget {
  const ErrorView({super.key, required this.error, required this.onRetry, required this.retryLabel});
  final Object error;
  final VoidCallback onRetry;
  final String retryLabel;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(ApiException.from(error).message, textAlign: TextAlign.center, style: const TextStyle(color: AsthaColors.muted)),
            const SizedBox(height: 12),
            OutlinedButton(onPressed: onRetry, child: Text(retryLabel)),
          ],
        ),
      ),
    );
  }
}

/// Round 44 px icon button with a border (search, bell).
class RoundIconButton extends StatelessWidget {
  const RoundIconButton({super.key, required this.icon, required this.tooltip, required this.onPressed, this.badge});
  final IconData icon;
  final String tooltip;
  final VoidCallback onPressed;
  final int? badge;

  @override
  Widget build(BuildContext context) {
    final button = IconButton(
      tooltip: tooltip,
      onPressed: onPressed,
      icon: Icon(icon, color: AsthaColors.ink),
      style: IconButton.styleFrom(
        backgroundColor: Colors.white,
        fixedSize: const Size(44, 44),
        side: const BorderSide(color: AsthaColors.line),
      ),
    );
    if (badge == null || badge == 0) return button;
    return Badge(label: Text('${badge! > 99 ? '99+' : badge}'), backgroundColor: AsthaColors.danger, child: button);
  }
}
