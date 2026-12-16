/// Taka with lakh grouping, like the web's formatBDT: 1450000 -> ৳14,50,000.
String formatBdt(num value, {int decimals = 0}) {
  final negative = value < 0;
  final fixed = value.abs().toStringAsFixed(decimals);
  final parts = fixed.split('.');
  final whole = parts[0];
  String grouped;
  if (whole.length <= 3) {
    grouped = whole;
  } else {
    final last3 = whole.substring(whole.length - 3);
    var rest = whole.substring(0, whole.length - 3);
    final groups = <String>[];
    while (rest.length > 2) {
      groups.insert(0, rest.substring(rest.length - 2));
      rest = rest.substring(0, rest.length - 2);
    }
    if (rest.isNotEmpty) groups.insert(0, rest);
    grouped = '${groups.join(',')},$last3';
  }
  final frac = parts.length > 1 ? '.${parts[1]}' : '';
  return '${negative ? '−' : ''}৳$grouped$frac';
}

/// Short form for summary tiles: ৳18.4 L, ৳1.42 Cr.
String formatBdtShort(num value) {
  final v = value.abs();
  final sign = value < 0 ? '−' : '';
  if (v >= 10000000) return '$sign৳${_trim(v / 10000000, 2)} Cr';
  if (v >= 100000) return '$sign৳${_trim(v / 100000, 1)} L';
  return formatBdt(value);
}

String _trim(num v, int d) {
  var s = v.toStringAsFixed(d);
  if (s.contains('.')) s = s.replaceFirst(RegExp(r'\.?0+$'), '');
  return s;
}
