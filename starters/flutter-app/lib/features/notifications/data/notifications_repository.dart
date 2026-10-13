import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../api/generated/export.dart' as api;
import '../../../core/network/problem_exception.dart';
import '../../../core/providers.dart';
import '../../projects/domain/project.dart';

@immutable
class AppNotification {
  const AppNotification({
    required this.id,
    required this.workflow,
    required this.title,
    required this.body,
    required this.read,
    required this.createdAt,
  });

  final String id;
  final String workflow;
  final String title;
  final String body;
  final bool read;
  final DateTime? createdAt;

  AppNotification markRead() => AppNotification(
    id: id,
    workflow: workflow,
    title: title,
    body: body,
    read: true,
    createdAt: createdAt,
  );
}

@immutable
class Inbox {
  const Inbox({required this.page, required this.unread});

  final KeysetPage<AppNotification> page;
  final int unread;
}

class NotificationsRepository {
  NotificationsRepository(this._api);

  final api.NotificationsApi _api;

  Future<Inbox> inbox({String? before, int limit = 20}) => guardApi(() async {
    final dto = await _api.notificationsControllerInbox(
      before: before,
      limit: limit,
    );
    return Inbox(
      page: KeysetPage(
        items: [
          for (final n in dto.items)
            AppNotification(
              id: n.id,
              workflow: n.workflow,
              title: n.title,
              body: n.body,
              read: n.readAt != null,
              createdAt: DateTime.tryParse(n.createdAt),
            ),
        ],
        nextCursor: dto.nextCursor,
      ),
      unread: dto.unread,
    );
  });

  Future<void> markRead(String id) =>
      guardApi(() => _api.notificationsControllerRead(id: id));

  Future<void> markAllRead() =>
      guardApi(() => _api.notificationsControllerReadAll());
}

final notificationsRepositoryProvider = Provider(
  (ref) => NotificationsRepository(ref.watch(notificationsApiProvider)),
);
