import 'package:flutter/foundation.dart';

/// Build-time configuration, set with `--dart-define=KEY=value`.
abstract final class Env {
  static const _apiUrl = String.fromEnvironment('API_URL');

  /// Backend base URL (no trailing slash). Defaults to the host machine as seen
  /// from the platform: the Android emulator reaches it at 10.0.2.2, everything
  /// else (iOS simulator, web, desktop) at localhost.
  static String get apiUrl {
    if (_apiUrl.isNotEmpty) return _apiUrl;
    final android = !kIsWeb && defaultTargetPlatform == TargetPlatform.android;
    return android ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
  }

  /// Origin sent with native requests. Better Auth rejects state-changing
  /// requests whose Origin is not trusted: add this value to the backend's
  /// `EXTRA_ORIGINS`. Browsers set Origin themselves (web uses WEB_ORIGIN).
  static const appOrigin = String.fromEnvironment(
    'APP_ORIGIN',
    defaultValue: 'kitapp://app',
  );
}
