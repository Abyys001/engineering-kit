import '../../../l10n/app_localizations.dart';

/// Backend rule (Better Auth `minPasswordLength`).
const minPasswordLength = 10;

final _email = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');

String? validateEmail(AppL10n l10n, String? value) {
  final v = value?.trim() ?? '';
  if (v.isEmpty) return l10n.emailRequired;
  return _email.hasMatch(v) ? null : l10n.emailInvalid;
}

/// [checkLength] is false on sign-in: never reject an existing password
/// client-side, the server decides.
String? validatePassword(
  AppL10n l10n,
  String? value, {
  bool checkLength = false,
}) {
  final v = value ?? '';
  if (v.isEmpty) return l10n.passwordRequired;
  if (checkLength && v.length < minPasswordLength) {
    return l10n.passwordTooShort(minPasswordLength);
  }
  return null;
}

String? validateRequired(String? value, String message) =>
    (value?.trim().isEmpty ?? true) ? message : null;

final _slug = RegExp(r'^[a-z0-9]+(-[a-z0-9]+)*$');

String slugify(String name) => name
    .toLowerCase()
    .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
    .replaceAll(RegExp(r'^-+|-+$'), '');

String? validateSlug(AppL10n l10n, String? value) =>
    _slug.hasMatch(value?.trim() ?? '') ? null : l10n.orgSlugInvalid;
