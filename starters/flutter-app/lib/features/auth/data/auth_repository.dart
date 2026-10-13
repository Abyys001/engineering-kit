import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../api/generated/export.dart' show AccessApi;
import '../../../core/network/problem_exception.dart';
import '../../../core/providers.dart';
import '../domain/auth_models.dart';

/// Better Auth cookie-session endpoints (not part of the Nest OpenAPI contract)
/// plus the tenant lookup from `/access/permissions`.
class AuthRepository {
  AuthRepository(this._dio, this._access);

  final Dio _dio;
  final AccessApi _access;

  static const _base = '/api/auth';

  Future<AuthUser> signInEmail({
    required String email,
    required String password,
  }) => guardApi(() async {
    final res = await _dio.post<Map<String, dynamic>>(
      '$_base/sign-in/email',
      data: {'email': email, 'password': password},
    );
    return AuthUser.fromJson(res.data!['user'] as Map<String, dynamic>);
  });

  /// With email verification on (the backend default) no session is created:
  /// returns null and the user must verify before signing in.
  Future<AuthUser?> signUpEmail({
    required String name,
    required String email,
    required String password,
  }) => guardApi(() async {
    final res = await _dio.post<Map<String, dynamic>>(
      '$_base/sign-up/email',
      data: {'name': name, 'email': email, 'password': password},
    );
    final token = res.data?['token'];
    final user = res.data?['user'];
    return token != null && user is Map<String, dynamic>
        ? AuthUser.fromJson(user)
        : null;
  });

  Future<void> requestMagicLink(String email) => guardApi(
    () => _dio.post<void>('$_base/sign-in/magic-link', data: {'email': email}),
  );

  Future<void> signOut() => guardApi(() => _dio.post<void>('$_base/sign-out'));

  /// The signed-in user, or null when there is no (valid) session.
  Future<AuthUser?> currentUser() => guardApi(() async {
    final res = await _dio.get<Map<String, dynamic>?>('$_base/get-session');
    final user = res.data?['user'];
    return user is Map<String, dynamic> ? AuthUser.fromJson(user) : null;
  });

  /// Active organization (= tenant) of the session, null before one is chosen.
  Future<String?> activeTenantId() =>
      guardApi(() async => (await _access.accessControllerList()).tenantId);

  Future<List<Organization>> listOrganizations() => guardApi(() async {
    final res = await _dio.get<List<dynamic>>('$_base/organization/list');
    return [
      for (final o in res.data ?? const [])
        Organization.fromJson(o as Map<String, dynamic>),
    ];
  });

  Future<Organization> createOrganization({
    required String name,
    required String slug,
  }) => guardApi(() async {
    final res = await _dio.post<Map<String, dynamic>>(
      '$_base/organization/create',
      data: {'name': name, 'slug': slug},
    );
    return Organization.fromJson(res.data!);
  });

  Future<void> setActiveOrganization(String organizationId) => guardApi(
    () => _dio.post<void>(
      '$_base/organization/set-active',
      data: {'organizationId': organizationId},
    ),
  );
}

final authRepositoryProvider = Provider(
  (ref) => AuthRepository(ref.watch(dioProvider), ref.watch(accessApiProvider)),
);
