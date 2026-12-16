import 'dart:async';

import 'package:dio/dio.dart';

import 'token_store.dart';

/// Base address of the web app, e.g.
/// flutter run --dart-define=API_BASE_URL=https://astha.vercel.app
const apiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: 'http://10.0.2.2:3000');

/// An error from the API: `code` is stable (see docs/MOBILE_API.md in the web repo),
/// `message` is ready to show.
class ApiException implements Exception {
  ApiException(this.code, this.message, [this.status]);
  final String code;
  final String message;
  final int? status;

  bool get signedOut => code == 'signed_out' || code == 'wrong_login';

  @override
  String toString() => message;

  static ApiException from(Object e) {
    if (e is ApiException) return e;
    if (e is DioException) {
      final data = e.response?.data;
      if (data is Map && data['error'] is Map) {
        final err = data['error'] as Map;
        return ApiException('${err['code']}', '${err['message']}', e.response?.statusCode);
      }
      if (e.type == DioExceptionType.connectionError ||
          e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout) {
        return ApiException('offline', 'No connection. Check the internet and try again.');
      }
    }
    return ApiException('server_error', 'Something went wrong. Try again.');
  }
}

/// Called when the server says this phone is signed out, so the app can show the login screen.
typedef SignedOutCallback = void Function();

/// Talks to /api/m/v1. Adds the access token, and when it has expired, swaps the
/// refresh token for new ones once and repeats the call.
class Api {
  Api({required this.tokens, required this.onSignedOut}) {
    dio = Dio(BaseOptions(
      baseUrl: '$apiBaseUrl/api/m/v1/',
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 30),
      contentType: 'application/json',
    ));
    dio.interceptors.add(QueuedInterceptorsWrapper(
      onRequest: (options, handler) async {
        if (options.extra['noAuth'] != true) {
          final token = await tokens.accessToken();
          if (token != null) options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (error, handler) async {
        final code = _code(error);
        final retried = error.requestOptions.extra['retried'] == true;
        if (code == 'token_expired' && !retried && await _refresh()) {
          final opts = error.requestOptions..extra['retried'] = true;
          opts.headers['Authorization'] = 'Bearer ${await tokens.accessToken()}';
          try {
            return handler.resolve(await dio.fetch(opts));
          } on DioException catch (e) {
            return handler.next(e);
          }
        }
        if (code == 'signed_out' || (code == 'token_expired' && retried)) {
          await tokens.clear();
          onSignedOut();
        }
        handler.next(error);
      },
    ));
  }

  final TokenStore tokens;
  final SignedOutCallback onSignedOut;
  late final Dio dio;
  Completer<bool>? _refreshing;

  static String? _code(DioException e) {
    final data = e.response?.data;
    return data is Map && data['error'] is Map ? '${(data['error'] as Map)['code']}' : null;
  }

  Future<bool> _refresh() async {
    if (_refreshing != null) return _refreshing!.future;
    final done = Completer<bool>();
    _refreshing = done;
    try {
      final refresh = await tokens.refreshToken();
      if (refresh == null) {
        done.complete(false);
      } else {
        // A separate Dio, so this call does not pass through the interceptor above.
        final res = await Dio(BaseOptions(baseUrl: dio.options.baseUrl, contentType: 'application/json'))
            .post('auth/refresh', data: {'refreshToken': refresh});
        await tokens.save(res.data as Map<String, dynamic>);
        done.complete(true);
      }
    } catch (_) {
      done.complete(false);
    } finally {
      _refreshing = null;
    }
    return done.future;
  }

  Future<Map<String, dynamic>> get(String path, {Map<String, dynamic>? query}) async {
    try {
      final res = await dio.get(path, queryParameters: query);
      return res.data as Map<String, dynamic>;
    } catch (e) {
      throw ApiException.from(e);
    }
  }

  Future<Map<String, dynamic>> post(String path, {Object? body, bool noAuth = false}) async {
    try {
      final res = await dio.post(path, data: body ?? {}, options: Options(extra: {'noAuth': noAuth}));
      return res.data as Map<String, dynamic>;
    } catch (e) {
      throw ApiException.from(e);
    }
  }

  Future<Map<String, dynamic>> patch(String path, {Object? body}) async {
    try {
      final res = await dio.patch(path, data: body ?? {});
      return res.data as Map<String, dynamic>;
    } catch (e) {
      throw ApiException.from(e);
    }
  }
}
