// Optional end-to-end check against a running backend (cookie session, tenant,
// projects, upload pipeline). Skipped unless INTEGRATION_API_URL is defined:
//
//   flutter test test/integration \
//     --dart-define=INTEGRATION_API_URL=http://localhost:3000
//
// The backend needs EXTRA_ORIGINS=kitapp://app and REQUIRE_EMAIL_VERIFICATION=false.
import 'dart:convert';

import 'package:cookie_jar/cookie_jar.dart';
import 'package:dio/dio.dart';
import 'package:dio_cookie_manager/dio_cookie_manager.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/api/generated/export.dart'
    show AccessApi, FilesApi, NotificationsApi, ProjectsApi;
import 'package:kit_app/core/network/api_interceptor.dart';
import 'package:kit_app/core/network/problem_exception.dart';
import 'package:kit_app/features/auth/data/auth_repository.dart';
import 'package:kit_app/features/files/data/files_repository.dart';
import 'package:kit_app/features/notifications/data/notifications_repository.dart';
import 'package:kit_app/features/projects/data/projects_repository.dart';

const apiUrl = String.fromEnvironment('INTEGRATION_API_URL');

// 1x1 transparent PNG.
final png = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
);

void main() {
  test(
    'sign up -> workspace -> project -> upload -> inbox',
    () async {
      final dio = Dio(BaseOptions(baseUrl: apiUrl))
        ..interceptors.addAll([
          CookieManager(CookieJar()),
          ApiInterceptor(origin: 'kitapp://app'),
        ]);
      final auth = AuthRepository(dio, AccessApi(dio));
      final stamp = DateTime.now().microsecondsSinceEpoch;
      final email = 'flutter-$stamp@example.test';

      expect(await auth.currentUser(), isNull);
      await auth.signUpEmail(
        name: 'Flutter Test',
        email: email,
        password: 'correct-horse-battery',
      );
      final user = await auth.signInEmail(
        email: email,
        password: 'correct-horse-battery',
      );
      expect(user.email, email);
      expect(await auth.activeTenantId(), isNull);

      final org = await auth.createOrganization(
        name: 'Flutter $stamp',
        slug: 'flutter-$stamp',
      );
      await auth.setActiveOrganization(org.id);
      expect(await auth.activeTenantId(), org.id);

      final projects = ProjectsRepository(ProjectsApi(dio));
      final created = await projects.create(
        name: 'Integration',
        minor: '123456',
        currency: 'USD',
        idempotencyKey: 'it-key-$stamp',
      );
      expect(created.budget.amount, '1234.56');
      // Same key => same project, no duplicate.
      final again = await projects.create(
        name: 'Integration',
        minor: '123456',
        currency: 'USD',
        idempotencyKey: 'it-key-$stamp',
      );
      expect(again.id, created.id);
      final page = await projects.list();
      expect(page.items.map((p) => p.id), [created.id]);

      await expectLater(
        projects.create(
          name: '',
          minor: '1',
          currency: 'USD',
          idempotencyKey: 'it-bad-$stamp',
        ),
        throwsA(
          isA<ProblemException>()
              .having((p) => p.status, 'status', 422)
              .having((p) => p.fieldError('name'), 'name error', isNotNull),
        ),
      );

      final files = FilesRepository(
        FilesApi(dio),
        pollInterval: const Duration(milliseconds: 500),
      );
      final result = await files.upload(
        filename: 'pixel.png',
        contentType: 'image/png',
        bytes: png,
      );
      expect(result.status, isNot(FileStatus.failed));

      final inbox = await NotificationsRepository(NotificationsApi(dio))
          .inbox();
      expect(inbox.unread, greaterThanOrEqualTo(0));

      await auth.signOut();
      expect(await auth.currentUser(), isNull);
    },
    skip: apiUrl.isEmpty ? 'set --dart-define=INTEGRATION_API_URL' : false,
    timeout: const Timeout(Duration(seconds: 90)),
  );
}
