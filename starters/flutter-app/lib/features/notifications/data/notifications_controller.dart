import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../auth/data/session_controller.dart';
import 'notifications_repository.dart';

@immutable
class NotificationsState {
  const NotificationsState({
    this.items = const [],
    this.unread = 0,
    this.nextCursor,
    this.loadingMore = false,
  });

  final List<AppNotification> items;
  final int unread;
  final String? nextCursor;
  final bool loadingMore;

  bool get hasMore => nextCursor != null;
}

class NotificationsController extends AsyncNotifier<NotificationsState> {
  NotificationsRepository get _repo =>
      ref.read(notificationsRepositoryProvider);

  @override
  Future<NotificationsState> build() async {
    ref.watch(sessionProvider.select((s) => s.value?.tenantId));
    return _fetch();
  }

  Future<NotificationsState> _fetch() async {
    final inbox = await _repo.inbox();
    return NotificationsState(
      items: inbox.page.items,
      unread: inbox.unread,
      nextCursor: inbox.page.nextCursor,
    );
  }

  Future<void> refresh() async {
    final next = await AsyncValue.guard(_fetch);
    if (next.hasValue) state = next;
    if (next.hasError && !state.hasValue) state = next;
  }

  Future<void> loadMore() async {
    final c = state.value;
    if (c == null || !c.hasMore || c.loadingMore) return;
    state = AsyncData(
      NotificationsState(
        items: c.items,
        unread: c.unread,
        nextCursor: c.nextCursor,
        loadingMore: true,
      ),
    );
    try {
      final inbox = await _repo.inbox(before: c.nextCursor);
      state = AsyncData(
        NotificationsState(
          items: [...c.items, ...inbox.page.items],
          unread: inbox.unread,
          nextCursor: inbox.page.nextCursor,
        ),
      );
    } on Object {
      state = AsyncData(
        NotificationsState(
          items: c.items,
          unread: c.unread,
          nextCursor: c.nextCursor,
        ),
      );
    }
  }

  /// Optimistic: flips locally, rolls back if the call fails.
  Future<void> markRead(String id) async {
    final c = state.value;
    if (c == null) return;
    final target = c.items.where((n) => n.id == id && !n.read).firstOrNull;
    if (target == null) return;
    state = AsyncData(
      NotificationsState(
        items: [for (final n in c.items) n.id == id ? n.markRead() : n],
        unread: c.unread > 0 ? c.unread - 1 : 0,
        nextCursor: c.nextCursor,
      ),
    );
    try {
      await _repo.markRead(id);
    } on Object {
      state = AsyncData(c);
      rethrow;
    }
  }

  Future<void> markAllRead() async {
    final c = state.value;
    if (c == null || c.unread == 0) return;
    await _repo.markAllRead();
    state = AsyncData(
      NotificationsState(
        items: [for (final n in c.items) n.markRead()],
        unread: 0,
        nextCursor: c.nextCursor,
      ),
    );
  }
}

final notificationsProvider =
    AsyncNotifierProvider<NotificationsController, NotificationsState>(
      NotificationsController.new,
    );

/// Badge count for the navigation bar; 0 until the inbox has loaded.
final unreadCountProvider = Provider<int>(
  (ref) => ref.watch(notificationsProvider).value?.unread ?? 0,
);
