import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/api/generated/export.dart' show AccessApi;
import 'package:kit_app/core/network/api_interceptor.dart';
import 'package:kit_app/core/network/problem_exception.dart';
import 'package:kit_app/features/auth/data/auth_repository.dart';
import 'package:kit_app/features/auth/domain/auth_models.dart';
import 'package:kit_app/core/router/app_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../support/fake_adapter.dart';

const user = {'id': 'u1', 'email': 'a@b.co', 'name': 'Ada'};

void main() {
  late FakeAdapter adapter;
  late AuthRepository repo;

  setUp(() {
    adapter = FakeAdapter((_) => jsonBody({}));
    final dio = testDio(adapter)
      ..interceptors.add(ApiInterceptor(origin: 'kitapp://app'));
    repo = AuthRepository(dio, AccessApi(dio));
  });

  test('signInEmail posts credentials and returns the user', () async {
    adapter.handler = (_) =>
        jsonBody({'redirect': false, 'token': 't', 'user': user});
    final u = await repo.signInEmail(
      email: 'a@b.co',
      password: 'secret-pass-1',
    );
    final req = adapter.requests.single;
    expect(req.path, '/api/auth/sign-in/email');
    expect(req.data, {'email': 'a@b.co', 'password': 'secret-pass-1'});
    expect(req.headers['Origin'], 'kitapp://app');
    expect(u.name, 'Ada');
  });

  test('unverified email surfaces the Better Auth code', () async {
    adapter.handler = (_) => jsonBody({
      'code': 'EMAIL_NOT_VERIFIED',
      'message': 'nope',
    }, status: 403);
    await expectLater(
      repo.signInEmail(email: 'a@b.co', password: 'x'),
      throwsA(
        isA<ProblemException>().having(
          (p) => p.code,
          'code',
          'EMAIL_NOT_VERIFIED',
        ),
      ),
    );
  });

  test(
    'signUpEmail returns null when verification is required (no token)',
    () async {
      adapter.handler = (_) => jsonBody({'token': null, 'user': user});
      expect(
        await repo.signUpEmail(
          name: 'Ada',
          email: 'a@b.co',
          password: 'secret-pass-1',
        ),
        isNull,
      );
    },
  );

  test('currentUser is null for a "null" session body', () async {
    adapter.handler = (_) => ResponseBody.fromString(
      'null',
      200,
      headers: {
        'content-type': ['application/json'],
      },
    );
    expect(await repo.currentUser(), isNull);
  });

  test('currentUser parses the session user; activeTenantId reads /access/permissions', () async {
    adapter.handler = (o) => o.path.endsWith('get-session')
        ? jsonBody({'session': {}, 'user': user})
        : jsonBody({
            'tenantId': 'org-1',
            'permissions': ['project:read'],
          });
    expect((await repo.currentUser())!.email, 'a@b.co');
    expect(await repo.activeTenantId(), 'org-1');
  });

  test('createOrganization posts name + slug', () async {
    adapter.handler = (_) =>
        jsonBody({'id': 'o1', 'name': 'Acme', 'slug': 'acme'});
    final org = await repo.createOrganization(name: 'Acme', slug: 'acme');
    expect(adapter.requests.single.data, {'name': 'Acme', 'slug': 'acme'});
    expect(org.id, 'o1');
  });

  group('authRedirect', () {
    const signedOut = AsyncData(SessionState.signedOut);
    const noOrg = AsyncData(
      SessionState(
        user: AuthUser(id: 'u', email: 'e', name: 'n'),
      ),
    );
    const ready = AsyncData(
      SessionState(
        user: AuthUser(id: 'u', email: 'e', name: 'n'),
        tenantId: 't',
      ),
    );

    test(
      'loading goes to splash',
      () => expect(authRedirect(const AsyncLoading(), '/projects'), '/splash'),
    );
    test('signed out is sent to sign-in, but may stay on auth pages', () {
      expect(authRedirect(signedOut, '/projects'), '/sign-in');
      expect(authRedirect(signedOut, '/sign-in'), isNull);
      expect(authRedirect(signedOut, '/sign-up'), isNull);
    });
    test('signed in without a tenant must pick a workspace', () {
      expect(authRedirect(noOrg, '/projects'), '/org');
      expect(authRedirect(noOrg, '/org'), isNull);
    });
    test('ready users skip auth pages but may open the org picker', () {
      expect(authRedirect(ready, '/sign-in'), '/projects');
      expect(authRedirect(ready, '/splash'), '/projects');
      expect(authRedirect(ready, '/org'), isNull);
      expect(authRedirect(ready, '/projects/abc'), isNull);
    });
  });
}
