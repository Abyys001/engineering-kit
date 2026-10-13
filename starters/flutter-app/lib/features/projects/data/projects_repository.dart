import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../api/generated/export.dart' as api;
import '../../../core/network/problem_exception.dart';
import '../../../core/providers.dart';
import '../../shared/money_codec.dart';
import '../domain/project.dart';

class ProjectsRepository {
  ProjectsRepository(this._api);

  final api.ProjectsApi _api;

  Project _map(api.Project dto) => Project(
    id: dto.id,
    name: dto.name,
    description: dto.description,
    budget: moneyFromMinor(dto.budget.minor, dto.budget.currency),
    createdAt: DateTime.tryParse(dto.createdAt),
  );

  /// Keyset page: pass the previous page's `nextCursor` as [before].
  Future<KeysetPage<Project>> list({String? before, int limit = 20}) =>
      guardApi(() async {
        final page = await _api.projectsControllerList(
          before: before,
          limit: limit,
        );
        return KeysetPage(
          items: page.items.map(_map).toList(),
          nextCursor: page.nextCursor,
        );
      });

  Future<Project> get(String id) =>
      guardApi(() async => _map(await _api.projectsControllerGet(id: id)));

  /// [idempotencyKey] makes retries of the same submit safe: reuse one key per
  /// user intent, not per HTTP attempt.
  Future<Project> create({
    required String name,
    String? description,
    required String minor,
    required String currency,
    required String idempotencyKey,
  }) => guardApi(() async {
    final dto = await _api.projectsControllerCreate(
      body: api.CreateProjectRequest(
        name: name,
        description: description,
        budget: api.Money(minor: minor, currency: currency),
      ),
      idempotencyKey: idempotencyKey,
    );
    return _map(dto);
  });

  Future<void> delete(String id) =>
      guardApi(() => _api.projectsControllerRemove(id: id));
}

final projectsRepositoryProvider = Provider(
  (ref) => ProjectsRepository(ref.watch(projectsApiProvider)),
);
