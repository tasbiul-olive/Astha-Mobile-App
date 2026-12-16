import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Login tokens, kept in the phone's Keychain or Keystore.
class TokenStore {
  TokenStore([FlutterSecureStorage? storage]) : _s = storage ?? const FlutterSecureStorage();
  final FlutterSecureStorage _s;

  static const _access = 'access_token';
  static const _refresh = 'refresh_token';
  static const _user = 'user_json';

  Future<String?> accessToken() => _s.read(key: _access);
  Future<String?> refreshToken() => _s.read(key: _refresh);
  Future<String?> userJson() => _s.read(key: _user);

  /// Saves the answer of auth/login or auth/refresh.
  Future<void> save(Map<String, dynamic> tokens) async {
    await _s.write(key: _access, value: tokens['accessToken'] as String);
    await _s.write(key: _refresh, value: tokens['refreshToken'] as String);
    if (tokens['user'] != null) await _s.write(key: _user, value: _encodeUser(tokens['user'] as Map));
  }

  Future<void> clear() async {
    await _s.delete(key: _access);
    await _s.delete(key: _refresh);
    await _s.delete(key: _user);
  }

  static String _encodeUser(Map u) => [u['id'], u['email'], u['name'], u['role']].join('\u001f');
}
