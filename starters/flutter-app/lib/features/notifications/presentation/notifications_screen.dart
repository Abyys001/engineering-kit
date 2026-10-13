import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../l10n/app_localizations.dart';
import '../../shared/error_text.dart';
import '../data/notifications_controller.dart';
import '../data/notifications_repository.dart';

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final inbox = ref.watch(notificationsProvider);
    final unread = inbox.value?.unread ?? 0;
    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.notificationsTitle),
        actions: [
          TextButton(
            key: const Key('mark-all-read'),
            onPressed: unread == 0
                ? null
                : () => ref.read(notificationsProvider.notifier).markAllRead(),
            child: Text(l10n.notificationsMarkAll),
          ),
        ],
      ),
      body: inbox.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => ErrorState(
          title: l10n.notificationsLoadFailed,
          description: errorText(context, e),
          retryLabel: l10n.retry,
          onRetry: () => ref.invalidate(notificationsProvider),
        ),
        data: (state) => RefreshIndicator(
          onRefresh: () => ref.read(notificationsProvider.notifier).refresh(),
          child: state.items.isEmpty
              ? LayoutBuilder(
                  builder: (context, c) => SingleChildScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    child: SizedBox(
                      height: c.maxHeight,
                      child: EmptyState(
                        title: l10n.notificationsEmptyTitle,
                        description: l10n.notificationsEmptyBody,
                        iconName: 'check',
                      ),
                    ),
                  ),
                )
              : _InboxList(state: state),
        ),
      ),
    );
  }
}

class _InboxList extends ConsumerWidget {
  const _InboxList({required this.state});

  final NotificationsState state;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListView.builder(
      physics: const AlwaysScrollableScrollPhysics(),
      itemCount: state.items.length + (state.hasMore ? 1 : 0),
      itemBuilder: (context, i) {
        if (i == state.items.length) {
          Future.microtask(
            () => ref.read(notificationsProvider.notifier).loadMore(),
          );
          return const Padding(
            padding: EdgeInsets.all(XfamSpace.s4),
            child: Center(child: CircularProgressIndicator()),
          );
        }
        final n = state.items[i];
        return _NotificationTile(
          notification: n,
          onTap: () async {
            try {
              await ref.read(notificationsProvider.notifier).markRead(n.id);
            } on Object catch (e) {
              if (context.mounted) {
                showXfamSnackBar(
                  context,
                  message: errorText(context, e),
                  tone: XfamTone.danger,
                );
              }
            }
          },
        );
      },
    );
  }
}

class _NotificationTile extends StatelessWidget {
  const _NotificationTile({required this.notification, required this.onTap});

  final AppNotification notification;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).extension<XfamColors>()!;
    final locale = Localizations.localeOf(context).toLanguageTag();
    final date = notification.createdAt == null
        ? null
        : DateFormat.MMMd(locale)
              .add_Hm()
              .format(notification.createdAt!.toLocal());
    return ListTile(
      key: Key('notification-${notification.id}'),
      onTap: onTap,
      leading: Icon(
        notification.read
            ? Icons.notifications_none
            : Icons.notifications_active,
        color: notification.read ? colors.fgSubtle : colors.brand,
      ),
      title: Text(
        notification.title,
        style: TextStyle(
          fontWeight: notification.read ? FontWeight.normal : FontWeight.w600,
        ),
      ),
      subtitle: Text(
        notification.body,
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
      ),
      trailing: date == null
          ? null
          : Text(date, style: Theme.of(context).textTheme.labelSmall),
    );
  }
}
