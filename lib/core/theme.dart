import 'package:flutter/material.dart';

/// Same colours as the web app (src/app/globals.css).
class AsthaColors {
  static const brand = Color(0xFF17733F);
  static const brandDark = Color(0xFF0F5A30);
  static const brandTint = Color(0xFFE7F3EC);
  static const ink = Color(0xFF1A1D1B);
  static const muted = Color(0xFF5B635E);
  static const line = Color(0xFFE3E6E1);
  static const canvas = Color(0xFFF6F7F5);
  static const amber = Color(0xFF7A4F00);
  static const amberTint = Color(0xFFFFF3DC);
  static const danger = Color(0xFFB42318);
}

ThemeData buildTheme({bool bangla = false}) {
  final scheme = ColorScheme.fromSeed(
    seedColor: AsthaColors.brand,
    primary: AsthaColors.brand,
    surface: Colors.white,
    error: AsthaColors.danger,
  );
  final base = ThemeData(useMaterial3: true, colorScheme: scheme);
  // Inter and Noto Sans Bengali get bundled as assets in phase 1.
  return base.copyWith(
    scaffoldBackgroundColor: AsthaColors.canvas,
    textTheme: base.textTheme.apply(bodyColor: AsthaColors.ink, displayColor: AsthaColors.ink),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.white,
      foregroundColor: AsthaColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0.5,
    ),
    cardTheme: CardTheme(
      color: Colors.white,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AsthaColors.line),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: Colors.white,
      indicatorColor: AsthaColors.brandTint,
      labelTextStyle: WidgetStateProperty.all(const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size.fromHeight(52),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        textStyle: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: Color(0xFFD5DAD5)),
      ),
    ),
  );
}
