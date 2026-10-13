import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';

typedef Handler = FutureOr<ResponseBody> Function(RequestOptions options);

/// Scriptable [HttpClientAdapter]: records every request, answers via [handler].
class FakeAdapter implements HttpClientAdapter {
  FakeAdapter(this.handler);

  Handler handler;
  final requests = <RequestOptions>[];

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    requests.add(options);
    return handler(options);
  }

  @override
  void close({bool force = false}) {}
}

ResponseBody jsonBody(
  Object? data, {
  int status = 200,
  String contentType = 'application/json',
}) => ResponseBody.fromString(
  jsonEncode(data),
  status,
  headers: {
    Headers.contentTypeHeader: [contentType],
  },
);

ResponseBody problemBody(Map<String, Object?> problem) => jsonBody(
  problem,
  status: problem['status'] as int,
  contentType: 'application/problem+json',
);

Dio testDio(FakeAdapter adapter, {void Function(DioException)? onError}) =>
    Dio(BaseOptions(baseUrl: 'http://api.test'))..httpClientAdapter = adapter;
