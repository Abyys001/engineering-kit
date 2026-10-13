import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kit_ui/kit_ui.dart';

import 'core/router/app_router.dart';
import 'features/settings/settings_controller.dart';
import 'l10n/app_localizations.dart';

class App extends ConsumerWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);
    final router = ref.watch(routerProvider);
    final device = WidgetsBinding.instance.platformDispatcher.locale;
    final locale =
        settings.locale ??
        (supportedLanguageCodes.contains(device.languageCode)
            ? Locale(device.languageCode)
            : const Locale('en'));

    return MaterialApp.router(
      onGenerateTitle: (context) => AppL10n.of(context).appTitle,
      routerConfig: router,
      locale: settings.locale,
      supportedLocales: AppL10n.supportedLocales,
      localizationsDelegates: const [
        AppL10n.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      themeMode: settings.themeMode,
      theme: _theme(Brightness.light, locale),
      darkTheme: _theme(Brightness.dark, locale),
    );
  }

  /// The theme depends on the language (font stack, RTL line height), so it is
  /// built for the effective locale: the user's choice, else the device's.
  ThemeData _theme(Brightness brightness, Locale locale) => buildXfamTheme(
    brightness: brightness,
    locale: locale,
    preset: XfamPresets.mobileConsumer,
  );
}
