import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'api.dart';
import 'token_store.dart';

class AppUser {
  const AppUser({required this.id, required this.email, required this.name, required this.role});
  final String id;
  final String email;
  final String name;
  final String role;

  bool get isAdmin => role == 'ADMIN';

  factory AppUser.fromJson(Map<String, dynamic> j) =>
      AppUser(id: '${j['id']}', email: '${j['email']}', name: '${j['name']}', role: '${j['role']}');

  static AppUser? fromStored(String? s) {
    if (s == null) return null;
    final p = s.split('\u001f');
    return p.length == 4 ? AppUser(id: p[0], email: p[1], name: p[2], role: p[3]) : null;
  }
}

enum AuthStatus { checking, signedOut, signedIn }

class AuthState {
  const AuthState(this.status, [this.user]);
  final AuthStatus status;
  final AppUser? user;
}

final tokenStoreProvider = Provider<TokenStore>((ref) => TokenStore());

final apiProvider = Provider<Api>((ref) {
  return Api(
    tokens: ref.watch(tokenStoreProvider),
    onSignedOut: () => ref.read(authProvider.notifier).markSignedOut(),
  );
});

final authProvider = StateNotifierProvider<AuthController, AuthState>((ref) => AuthController(ref));

class AuthController extends StateNotifier<AuthState> {
  AuthController(this._ref) : super(const AuthState(AuthStatus.checking)) {
    _restore();
  }
  final Ref _ref;

  Future<void> _restore() async {
    final store = _ref.read(tokenStoreProvider);
    final user = AppUser.fromStored(await store.userJson());
    final refresh = await store.refreshToken();
    state = user != null && refresh != null ? AuthState(AuthStatus.signedIn, user) : const AuthState(AuthStatus.signedOut);
  }

  Future<void> login(String email, String password) async {
    final api = _ref.read(apiProvider);
    final res = await api.post('auth/login', noAuth: true, body: {
      'email': email.trim(),
      'password': password,
      'deviceName': _deviceName(),
      'platform': kIsWeb ? 'other' : (Platform.isAndroid ? 'android' : (Platform.isIOS ? 'ios' : 'other')),
    });
    await _ref.read(tokenStoreProvider).save(res);
    state = AuthState(AuthStatus.signedIn, AppUser.fromJson(res['user'] as Map<String, dynamic>));
  }

  Future<void> logout() async {
    try {
      await _ref.read(apiProvider).post('auth/logout');
    } catch (_) {
      // Signed out on this phone either way.
    }
    await _ref.read(tokenStoreProvider).clear();
    state = const AuthState(AuthStatus.signedOut);
  }

  void markSignedOut() {
    if (state.status != AuthStatus.signedOut) state = const AuthState(AuthStatus.signedOut);
  }

  static String _deviceName() {
    if (kIsWeb) return 'Browser';
    if (Platform.isAndroid) return 'Android phone';
    if (Platform.isIOS) return 'iPhone';
    return 'Phone';
  }
}
