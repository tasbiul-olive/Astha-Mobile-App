import 'package:astha_mobile/l10n/strings.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('English is the key, Bangla from the map, unknown words stay English', () {
    expect(tr('en', 'Today'), 'Today');
    expect(tr('bn', 'Today'), 'আজ');
    expect(tr('bn', 'Something new'), 'Something new');
  });
  test('fills {name}', () {
    expect(tr('en', 'Good morning, {name}', {'name': 'Rahim'}), 'Good morning, Rahim');
    expect(tr('bn', '{n} days late', {'n': 3}), '3 দিন দেরি');
  });
}
