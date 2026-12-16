import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Base address of the web app, e.g.
/// flutter run --dart-define=API_BASE_URL=https://astha.vercel.app
const apiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'http://10.0.2.2:3000');

const _storage = FlutterSecureStorage();
const _accessKey = 'access_token';

/// Client for the mobile API (/api/m/v1). Login and token refresh arrive in phase 0.
Dio buildApiClient() {
  final dio = Dio(BaseOptions(
    baseUrl: '$apiBaseUrl/api/m/v1/',
    connectTimeout: const Duration(seconds: 15),
    receiveTimeout: const Duration(seconds: 30),
  ));
  dio.interceptors.add(InterceptorsWrapper(
    onRequest: (options, handler) async {
      final token = await _storage.read(key: _accessKey);
      if (token != null) options.headers['Authorization'] = 'Bearer $token';
      handler.next(options);
    },
  ));
  return dio;
}
