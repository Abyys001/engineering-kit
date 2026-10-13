import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/providers.dart';

/// Locales the app ships (see lib/l10n). `fa` renders RTL.
const supportedLanguageCodes = ['en', 'fa'];

@immutable
class AppSettings {
  const AppSettings({this.themeMode = ThemeMode.system, this.languageCode});

  final ThemeMode themeMode;

  /// Null follows the device language (falling back to English).
  final String? languageCode;

  Locale? get locale => languageCode == null ? null : Locale(languageCode!);
}

class SettingsController extends Notifier<AppSettings> {
  static const _themeKey = 'settings.themeMode';
  static const _languageKey = 'settings.language';

  @override
  AppSettings build() {
    final prefs = ref.watch(sharedPreferencesProvider);
    final theme =
        ThemeMode.values.asNameMap()[prefs.getString(_themeKey)] ??
        ThemeMode.system;
    final language = prefs.getString(_languageKey);
    return AppSettings(
      themeMode: theme,
      languageCode: supportedLanguageCodes.contains(language) ? language : null,
    );
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    state = AppSettings(themeMode: mode, languageCode: state.languageCode);
    await ref.read(sharedPreferencesProvider).setString(_themeKey, mode.name);
  }

  /// Null = follow the device.
  Future<void> setLanguage(String? code) async {
    state = AppSettings(themeMode: state.themeMode, languageCode: code);
    final prefs = ref.read(sharedPreferencesProvider);
    await (code == null
        ? prefs.remove(_languageKey)
        : prefs.setString(_languageKey, code));
  }
}

final settingsProvider = NotifierProvider<SettingsController, AppSettings>(
  SettingsController.new,
);
