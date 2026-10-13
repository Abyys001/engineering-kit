import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/core/network/api_interceptor.dart';
import 'package:kit_app/core/network/problem_exception.dart';

import '../support/fake_adapter.dart';

void main() {
  late FakeAdapter adapter;
  late Dio dio;
  late List<bool> reachability;

  setUp(() {
    reachability = [];
    adapter = FakeAdapter((_) => jsonBody({'ok': true}));
    dio = testDio(adapter)
      ..interceptors.add(
        ApiInterceptor(
          origin: 'kitapp://app',
          onReachability: ({required reachable}) => reachability.add(reachable),
        ),
      );
  });

  group('request headers', () {
    test('adds Origin to every request', () async {
      await dio.get<dynamic>('/projects');
      expect(adapter.requests.single.headers['Origin'], 'kitapp://app');
    });

    test('adds a uuid Idempotency-Key to POST, fresh per request', () async {
      await dio.post<dynamic>('/projects', data: {'a': 1});
      await dio.post<dynamic>('/projects', data: {'a': 1});
      final keys = adapter.requests
          .map((r) => r.headers['Idempotency-Key'] as String)
          .toList();
      expect(
        keys[0],
        matches(
          RegExp(
            r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
          ),
        ),
      );
      expect(keys[0], isNot(keys[1]));
      // 8-128 URL-safe chars, as the backend requires.
      expect(keys[0].length, inInclusiveRange(8, 128));
    });

    test(
      'keeps a caller-supplied Idempotency-Key (any header casing)',
      () async {
        await dio.post<dynamic>(
          '/projects',
          options: Options(headers: {'idempotency-key': 'my-stable-key-1'}),
        );
        // Dio's header map is case-insensitive: one entry, the caller's value.
        final headers = adapter.requests.single.headers;
        expect(headers['Idempotency-Key'], 'my-stable-key-1');
        expect(
          headers.keys.where((k) => k.toLowerCase() == 'idempotency-key'),
          hasLength(1),
        );
      },
    );

    test('does not add Idempotency-Key to GET or PATCH', () async {
      await dio.get<dynamic>('/projects');
      await dio.patch<dynamic>('/projects/1', data: {});
      expect(
        adapter.requests.every(
          (r) => !r.headers.containsKey('Idempotency-Key'),
        ),
        isTrue,
      );
    });

    test('omits Origin when origin is null (web)', () async {
      final web = testDio(adapter)..interceptors.add(ApiInterceptor());
      await web.get<dynamic>('/x');
      expect(adapter.requests.last.headers.containsKey('Origin'), isFalse);
    });
  });

  group('problem+json', () {
    test(
      'parses a Nest problem with field errors into ProblemException',
      () async {
        adapter.handler = (_) => problemBody({
          'type': 'https://errors.example/validation',
          'title': 'Validation failed',
          'status': 422,
          'detail': 'Invalid body',
          'instance': '/projects',
          'requestId': 'req-1',
          'errors': [
            {'path': 'name', 'message': 'Required', 'code': 'too_small'},
          ],
        });
        final error = await dio
            .post<dynamic>('/projects')
            .then<Object>(
              (_) => fail('expected failure'),
              onError: (Object e) => e,
            );
        final problem = (error as DioException).error as ProblemException;
        expect(problem.status, 422);
        expect(problem.title, 'Validation failed');
        expect(problem.requestId, 'req-1');
        expect(problem.fieldError('name')!.code, 'too_small');
        expect(problem.message, 'Required');
        expect(problem.kind, ProblemKind.http);
      },
    );

    test('maps Better Auth {code, message} bodies', () async {
      adapter.handler = (_) => jsonBody({
        'code': 'EMAIL_NOT_VERIFIED',
        'message': 'Email not verified',
      }, status: 403);
      final error = await dio
          .post<dynamic>('/api/auth/sign-in/email')
          .then<Object>((_) => fail('x'), onError: (Object e) => e);
      final problem = (error as DioException).error as ProblemException;
      expect(problem.status, 403);
      expect(problem.code, 'EMAIL_NOT_VERIFIED');
      expect(problem.message, 'Email not verified');
    });

    test('guardApi unwraps to ProblemException', () async {
      adapter.handler = (_) => problemBody({
        'type': 'about:blank',
        'title': 'Unauthorized',
        'status': 401,
      });
      await expectLater(
        guardApi(() => dio.get<dynamic>('/projects')),
        throwsA(
          isA<ProblemException>().having(
            (p) => p.isUnauthorized,
            'isUnauthorized',
            isTrue,
          ),
        ),
      );
    });

    test('transport failure becomes a network ProblemException', () async {
      adapter.handler = (o) => throw DioException.connectionError(
        requestOptions: o,
        reason: 'refused',
      );
      await expectLater(
        guardApi(() => dio.get<dynamic>('/projects')),
        throwsA(
          isA<ProblemException>().having(
            (p) => p.isNetwork,
            'isNetwork',
            isTrue,
          ),
        ),
      );
    });
  });

  test('reports reachability: true after any HTTP answer, false after transport failure', () async {
    await dio.get<dynamic>('/ok');
    adapter.handler = (_) =>
        problemBody({'type': 'about:blank', 'title': 'Boom', 'status': 500});
    await dio.get<dynamic>('/boom').then<void>((_) {}, onError: (_) {});
    adapter.handler = (o) =>
        throw DioException.connectionError(requestOptions: o, reason: 'down');
    await dio.get<dynamic>('/down').then<void>((_) {}, onError: (_) {});
    expect(reachability, [true, true, false]);
  });
}
