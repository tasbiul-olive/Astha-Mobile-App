import 'package:astha_mobile/core/money.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('lakh grouping', () {
    expect(formatBdt(1450000), '৳14,50,000');
    expect(formatBdt(290), '৳290');
    expect(formatBdt(175.44, decimals: 2), '৳175.44');
    expect(formatBdt(12345678), '৳1,23,45,678');
  });
  test('short form', () {
    expect(formatBdtShort(1840000), '৳18.4 L');
    expect(formatBdtShort(14200000), '৳1.42 Cr');
  });
}
