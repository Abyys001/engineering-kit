import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../auth/data/session_controller.dart';
import '../domain/project.dart';
import 'projects_repository.dart';

@immutable
class ProjectsState {
  const ProjectsState({
    this.items = const [],
    this.nextCursor,
    this.loadingMore = false,
    this.loadMoreFailed = false,
  });

  final List<Project> items;
  final String? nextCursor;
  final bool loadingMore;
  final bool loadMoreFailed;

  bool get hasMore => nextCursor != null;

  ProjectsState copyWith({
    List<Project>? items,
    String? Function()? nextCursor,
    bool? loadingMore,
    bool? loadMoreFailed,
  }) => ProjectsState(
    items: items ?? this.items,
    nextCursor: nextCursor != null ? nextCursor() : this.nextCursor,
    loadingMore: loadingMore ?? this.loadingMore,
    loadMoreFailed: loadMoreFailed ?? this.loadMoreFailed,
  );
}

/// Keyset-paginated project list for the active tenant.
class ProjectsController extends AsyncNotifier<ProjectsState> {
  static const pageSize = 20;

  ProjectsRepository get _repo => ref.read(projectsRepositoryProvider);

  @override
  Future<ProjectsState> build() async {
    // A tenant switch must never show the previous tenant's rows.
    ref.watch(sessionProvider.select((s) => s.value?.tenantId));
    final page = await _repo.list(limit: pageSize);
    return ProjectsState(items: page.items, nextCursor: page.nextCursor);
  }

  /// Pull-to-refresh: keeps the old list visible while loading.
  Future<void> refresh() async {
    final page = await AsyncValue.guard(() => _repo.list(limit: pageSize));
    state = page.when(
      data: (p) =>
          AsyncData(ProjectsState(items: p.items, nextCursor: p.nextCursor)),
      error: AsyncError.new,
      loading: () => state,
    );
  }

  Future<void> loadMore() async {
    final current = state.value;
    if (current == null || !current.hasMore || current.loadingMore) return;
    state = AsyncData(
      current.copyWith(loadingMore: true, loadMoreFailed: false),
    );
    try {
      final page = await _repo.list(
        before: current.nextCursor,
        limit: pageSize,
      );
      state = AsyncData(
        current.copyWith(
          items: [...current.items, ...page.items],
          nextCursor: () => page.nextCursor,
          loadingMore: false,
        ),
      );
    } on Object {
      state = AsyncData(
        current.copyWith(loadingMore: false, loadMoreFailed: true),
      );
    }
  }

  /// Newest-first list: a created project goes on top without a refetch.
  void prepend(Project project) {
    final current = state.value;
    if (current == null) return;
    state = AsyncData(current.copyWith(items: [project, ...current.items]));
  }

  void removeLocal(String id) {
    final current = state.value;
    if (current == null) return;
    state = AsyncData(
      current.copyWith(items: current.items.where((p) => p.id != id).toList()),
    );
  }
}

final projectsProvider =
    AsyncNotifierProvider<ProjectsController, ProjectsState>(
      ProjectsController.new,
    );

final projectProvider = FutureProvider.autoDispose.family<Project, String>(
  (ref, id) => ref.watch(projectsRepositoryProvider).get(id),
);
