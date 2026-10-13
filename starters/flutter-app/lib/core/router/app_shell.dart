import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../features/notifications/data/notifications_controller.dart';
import '../../l10n/app_localizations.dart';
import '../providers.dart';

/// Bottom bar on phones, rail on wide screens (kit AdaptiveScaffold), plus the
/// offline banner driven by the API interceptor's reachability signal.
class AppShell extends ConsumerWidget {
  const AppShell({super.key, required this.shell});

  final StatefulNavigationShell shell;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final unread = ref.watch(unreadCountProvider);
    final reachable = ref.watch(reachabilityProvider);

    Widget notificationsIcon(IconData icon) => Badge(
      isLabelVisible: unread > 0,
      label: Text('$unread'),
      child: Icon(icon),
    );

    return AdaptiveScaffold(
      selectedIndex: shell.currentIndex,
      onDestinationSelected: (i) =>
          shell.goBranch(i, initialLocation: i == shell.currentIndex),
      destinations: [
        XfamDestination(
          icon: const Icon(Icons.folder_outlined),
          selectedIcon: const Icon(Icons.folder),
          label: l10n.navProjects,
        ),
        XfamDestination(
          icon: notificationsIcon(Icons.notifications_outlined),
          selectedIcon: notificationsIcon(Icons.notifications),
          label: l10n.navNotifications,
        ),
        XfamDestination(
          icon: const Icon(Icons.settings_outlined),
          selectedIcon: const Icon(Icons.settings),
          label: l10n.navSettings,
        ),
      ],
      bodyBuilder: (_) => Column(
        children: [
          ValueListenableBuilder<bool>(
            valueListenable: reachable,
            builder: (_, ok, _) =>
                OfflineBanner(isOffline: !ok, label: l10n.offlineBanner),
          ),
          Expanded(child: shell),
        ],
      ),
    );
  }
}
