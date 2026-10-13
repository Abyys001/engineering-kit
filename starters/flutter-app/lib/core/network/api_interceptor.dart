import 'package:dio/dio.dart';
import 'package:uuid/uuid.dart';

import 'problem_exception.dart';

/// Cross-cutting request/response rules for the backend API:
///  - `Origin` on native clients (Better Auth CSRF check; browsers set their own),
///  - `Idempotency-Key` (uuid v4) on every POST that lacks one,
///  - failures become a [ProblemException] carried in `DioException.error`,
///  - reachability callback so the UI can show an offline banner.
class ApiInterceptor extends Interceptor {
  ApiInterceptor({this.origin, this.onReachability, Uuid? uuid})
    : _uuid = uuid ?? const Uuid();

  /// Null on web, where the browser owns the Origin header.
  final String? origin;
  final void Function({required bool reachable})? onReachability;
  final Uuid _uuid;

  static const idempotencyHeader = 'Idempotency-Key';

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    if (origin != null && !_has(options, 'origin')) {
      options.headers['Origin'] = origin;
    }
    if (options.method.toUpperCase() == 'POST' &&
        !_has(options, 'idempotency-key')) {
      options.headers[idempotencyHeader] = _uuid.v4();
    }
    handler.next(options);
  }

  @override
  void onResponse(
    Response<dynamic> response,
    ResponseInterceptorHandler handler,
  ) {
    onReachability?.call(reachable: true);
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    final problem = ProblemException.fromDio(err);
    // Any HTTP answer, even an error, proves the server is reachable.
    onReachability?.call(reachable: !problem.isNetwork);
    handler.next(
      DioException(
        requestOptions: err.requestOptions,
        response: err.response,
        type: err.type,
        error: problem,
        stackTrace: err.stackTrace,
        message: problem.message,
      ),
    );
  }

  static bool _has(RequestOptions o, String lowerName) =>
      o.headers.keys.any((k) => k.toLowerCase() == lowerName);
}
