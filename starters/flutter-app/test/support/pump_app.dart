import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/features/auth/data/session_controller.dart';
import 'package:kit_app/features/auth/domain/auth_models.dart';
import 'package:kit_app/l10n/app_localizations.dart';
import 'package:kit_ui/kit_ui.dart';

class FakeSession extends SessionController {
  @override
  Future<SessionState> build() async => const SessionState(
    user: AuthUser(id: 'u1', email: 'a@b.co', name: 'Ada'),
    tenantId: 'tenant-1',
  );
}

/// Mounts [home] with the real theme + l10n, reduced motion (no endless
/// illustration ticker) and the given provider overrides.
Future<void> pumpApp(
  WidgetTester tester,
  Widget home, {
  List<Override> overrides = const [],
  Locale locale = const Locale('en'),
  SessionController Function() session = FakeSession.new,
}) async {
  await tester.pumpWidget(
    ProviderScope(
      retry: (_, _) => null,
      overrides: [sessionProvider.overrideWith(session), ...overrides],
      child: MediaQuery(
        data: const MediaQueryData(
          disableAnimations: true,
          size: Size(420, 900),
        ),
        child: MaterialApp(
          locale: locale,
          supportedLocales: AppL10n.supportedLocales,
          localizationsDelegates: const [
            AppL10n.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          theme: buildXfamTheme(
            brightness: Brightness.light,
            locale: locale,
            preset: XfamPresets.mobileConsumer,
          ),
          home: home,
        ),
      ),
    ),
  );
  await tester.pump();
}
