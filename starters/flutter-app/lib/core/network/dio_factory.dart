import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import 'api_interceptor.dart';
import 'session_cookies.dart';

/// Builds the app's Dio: JSON API client with cookie session, Origin,
/// Idempotency-Key and problem+json handling.
///
/// Pass [adapter] in tests to stub the transport; cookies are then skipped.
Future<Dio> buildDio({
  required String baseUrl,
  required String appOrigin,
  void Function({required bool reachable})? onReachability,
  HttpClientAdapter? adapter,
}) async {
  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 30),
      headers: {'Accept': 'application/json, application/problem+json'},
    ),
  );
  if (adapter != null) {
    dio.httpClientAdapter = adapter;
  } else {
    await attachSessionCookies(dio);
  }
  dio.interceptors.add(
    ApiInterceptor(
      origin: kIsWeb ? null : appOrigin,
      onReachability: onReachability,
    ),
  );
  return dio;
}
