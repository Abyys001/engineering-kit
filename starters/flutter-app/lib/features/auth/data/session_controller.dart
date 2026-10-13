import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/auth_models.dart';
import 'auth_repository.dart';

/// Single source of truth for "who is signed in, in which tenant". The router
/// redirects off this; screens call the action methods and handle thrown
/// `ProblemException`s locally (so a wrong password never flips global state).
class SessionController extends AsyncNotifier<SessionState> {
  AuthRepository get _repo => ref.read(authRepositoryProvider);

  @override
  Future<SessionState> build() => _load();

  Future<SessionState> _load() async {
    final user = await _repo.currentUser();
    if (user == null) return SessionState.signedOut;
    return SessionState(user: user, tenantId: await _repo.activeTenantId());
  }

  Future<void> reload() async {
    state = await AsyncValue.guard(_load);
  }

  Future<void> signIn({required String email, required String password}) async {
    await _repo.signInEmail(email: email, password: password);
    await reload();
  }

  /// True if the account is signed in right away, false if email verification
  /// is required first.
  Future<bool> signUp({
    required String name,
    required String email,
    required String password,
  }) async {
    final user = await _repo.signUpEmail(
      name: name,
      email: email,
      password: password,
    );
    if (user == null) return false;
    await reload();
    return true;
  }

  Future<void> signOut() async {
    await _repo.signOut();
    state = const AsyncData(SessionState.signedOut);
  }

  /// Creates the organization and makes it the active tenant.
  Future<void> createOrganization({
    required String name,
    required String slug,
  }) async {
    final org = await _repo.createOrganization(name: name, slug: slug);
    await _repo.setActiveOrganization(org.id);
    await reload();
  }

  Future<void> selectOrganization(String organizationId) async {
    await _repo.setActiveOrganization(organizationId);
    await reload();
  }
}

final sessionProvider = AsyncNotifierProvider<SessionController, SessionState>(
  SessionController.new,
);

final organizationsProvider = FutureProvider.autoDispose<List<Organization>>(
  (ref) => ref.watch(authRepositoryProvider).listOrganizations(),
);
