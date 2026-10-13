import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../l10n/app_localizations.dart';
import '../auth/data/session_controller.dart';
import 'settings_controller.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final settings = ref.watch(settingsProvider);
    final controller = ref.read(settingsProvider.notifier);
    final user = ref.watch(sessionProvider).value?.user;
    final headline = Theme.of(context).textTheme.titleMedium;

    String languageLabel(String? code) => switch (code) {
      'en' => l10n.languageEn,
      'fa' => l10n.languageFa,
      _ => l10n.languageSystem,
    };

    return Scaffold(
      appBar: AppBar(title: Text(l10n.settingsTitle)),
      body: ListView(
        padding: const EdgeInsets.all(XfamSpace.s4),
        children: [
          Text(l10n.settingsAppearance, style: headline),
          const SizedBox(height: XfamSpace.s2),
          SegmentedButton<ThemeMode>(
            key: const Key('theme-mode'),
            segments: [
              ButtonSegment(
                value: ThemeMode.system,
                label: Text(l10n.themeSystem),
              ),
              ButtonSegment(
                value: ThemeMode.light,
                label: Text(l10n.themeLight),
              ),
              ButtonSegment(value: ThemeMode.dark, label: Text(l10n.themeDark)),
            ],
            selected: {settings.themeMode},
            onSelectionChanged: (s) => controller.setThemeMode(s.first),
          ),
          const SizedBox(height: XfamSpace.s6),
          Text(l10n.settingsLanguage, style: headline),
          const SizedBox(height: XfamSpace.s2),
          DropdownMenu<String?>(
            key: const Key('language'),
            initialSelection: settings.languageCode,
            expandedInsets: EdgeInsets.zero,
            requestFocusOnTap: false,
            dropdownMenuEntries: [
              for (final code in [null, ...supportedLanguageCodes])
                DropdownMenuEntry(value: code, label: languageLabel(code)),
            ],
            onSelected: (code) => controller.setLanguage(code),
          ),
          const SizedBox(height: XfamSpace.s6),
          Text(l10n.settingsAccount, style: headline),
          if (user != null)
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(user.name),
              subtitle: Text(user.email),
            ),
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(l10n.settingsSwitchWorkspace),
            trailing: const XfamIcon('chevron-right'),
            onTap: () => context.go('/org'),
          ),
          ListTile(
            key: const Key('sign-out'),
            contentPadding: EdgeInsets.zero,
            title: Text(l10n.settingsSignOut),
            onTap: () => ref.read(sessionProvider.notifier).signOut(),
          ),
        ],
      ),
    );
  }
}
