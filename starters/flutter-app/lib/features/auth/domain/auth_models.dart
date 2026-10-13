import 'package:flutter/foundation.dart';

@immutable
class AuthUser {
  const AuthUser({required this.id, required this.email, required this.name});

  final String id;
  final String email;
  final String name;

  factory AuthUser.fromJson(Map<String, dynamic> json) => AuthUser(
    id: json['id'] as String,
    email: json['email'] as String,
    name: (json['name'] as String?) ?? '',
  );
}

@immutable
class Organization {
  const Organization({
    required this.id,
    required this.name,
    required this.slug,
  });

  final String id;
  final String name;
  final String slug;

  factory Organization.fromJson(Map<String, dynamic> json) => Organization(
    id: json['id'] as String,
    name: json['name'] as String,
    slug: (json['slug'] as String?) ?? '',
  );
}

/// What the router needs: who is signed in and which tenant is active.
@immutable
class SessionState {
  const SessionState({this.user, this.tenantId});

  final AuthUser? user;
  final String? tenantId;

  bool get signedIn => user != null;
  bool get ready => signedIn && tenantId != null;

  static const signedOut = SessionState();
}
