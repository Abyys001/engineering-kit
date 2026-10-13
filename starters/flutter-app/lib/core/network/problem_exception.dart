import 'package:dio/dio.dart';

/// One field-level validation failure from a problem+json `errors` array.
class FieldProblem {
  const FieldProblem({required this.path, required this.message, this.code});

  final String path;
  final String message;
  final String? code;
}

enum ProblemKind { http, network, timeout, cancelled, unknown }

/// RFC 9457 problem+json as a typed exception. Also built from non-problem
/// bodies (Better Auth answers `{code, message}`) and from transport failures,
/// so callers handle a single error type.
class ProblemException implements Exception {
  const ProblemException({
    required this.title,
    this.status = 0,
    this.type = 'about:blank',
    this.detail,
    this.instance,
    this.requestId,
    this.code,
    this.errors = const [],
    this.kind = ProblemKind.http,
  });

  final String type;
  final String title;
  final int status;
  final String? detail;
  final String? instance;
  final String? requestId;

  /// Machine-readable code (Better Auth `code`, e.g. `EMAIL_NOT_VERIFIED`).
  final String? code;
  final List<FieldProblem> errors;
  final ProblemKind kind;

  bool get isNetwork =>
      kind == ProblemKind.network || kind == ProblemKind.timeout;
  bool get isUnauthorized => status == 401;

  /// Best human-readable text: field errors beat detail beat title.
  String get message {
    if (errors.isNotEmpty) return errors.map((e) => e.message).join('\n');
    return detail ?? title;
  }

  FieldProblem? fieldError(String path) {
    for (final e in errors) {
      if (e.path == path) return e;
    }
    return null;
  }

  factory ProblemException.fromResponse(Response<dynamic> response) {
    final status = response.statusCode ?? 0;
    final body = response.data;
    if (body is Map) {
      final errors = body['errors'];
      return ProblemException(
        type: body['type'] as String? ?? 'about:blank',
        title:
            body['title'] as String? ??
            body['message'] as String? ??
            'HTTP $status',
        status: (body['status'] as num?)?.toInt() ?? status,
        detail: body['detail'] as String?,
        instance: body['instance'] as String?,
        requestId: body['requestId'] as String?,
        code: body['code'] as String?,
        errors: errors is List
            ? [
                for (final e in errors.whereType<Map<dynamic, dynamic>>())
                  FieldProblem(
                    path: '${e['path']}',
                    message: '${e['message']}',
                    code: e['code'] as String?,
                  ),
              ]
            : const [],
      );
    }
    return ProblemException(
      title: response.statusMessage ?? 'HTTP $status',
      status: status,
    );
  }

  factory ProblemException.fromDio(DioException e) {
    final existing = e.error;
    if (existing is ProblemException) return existing;
    final response = e.response;
    if (response != null) return ProblemException.fromResponse(response);
    return switch (e.type) {
      DioExceptionType.connectionTimeout ||
      DioExceptionType.sendTimeout ||
      DioExceptionType.receiveTimeout => const ProblemException(
        title: 'Request timed out',
        kind: ProblemKind.timeout,
      ),
      DioExceptionType.cancel => const ProblemException(
        title: 'Request cancelled',
        kind: ProblemKind.cancelled,
      ),
      DioExceptionType.connectionError => const ProblemException(
        title: 'Cannot reach the server',
        kind: ProblemKind.network,
      ),
      _ => ProblemException(
        title: e.message ?? 'Unexpected error',
        kind: ProblemKind.unknown,
      ),
    };
  }

  @override
  String toString() =>
      'ProblemException($status $title${detail != null ? ': $detail' : ''})';
}

/// Runs [call] and surfaces any [DioException] as a [ProblemException].
Future<T> guardApi<T>(Future<T> Function() call) async {
  try {
    return await call();
  } on DioException catch (e) {
    throw ProblemException.fromDio(e);
  }
}
