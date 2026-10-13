import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../l10n/app_localizations.dart';
import '../../shared/art.dart';
import '../../shared/error_text.dart';
import '../data/projects_controller.dart';
import '../domain/project.dart';
import 'create_project_sheet.dart';

class ProjectsScreen extends ConsumerWidget {
  const ProjectsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final projects = ref.watch(projectsProvider);
    return Scaffold(
      appBar: AppBar(title: Text(l10n.projectsTitle)),
      floatingActionButton: FloatingActionButton.extended(
        key: const Key('new-project'),
        onPressed: () => showCreateProjectSheet(context),
        icon: const Icon(Icons.add),
        label: Text(l10n.projectsNew),
      ),
      body: projects.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => ErrorState(
          title: l10n.projectsLoadFailed,
          description: errorText(context, e),
          retryLabel: l10n.retry,
          onRetry: () => ref.invalidate(projectsProvider),
        ),
        data: (state) => RefreshIndicator(
          onRefresh: () => ref.read(projectsProvider.notifier).refresh(),
          child: state.items.isEmpty
              ? const _EmptyProjects()
              : _ProjectList(state: state),
        ),
      ),
    );
  }
}

/// Scrollable even when empty, so pull-to-refresh works on the empty state too.
class _EmptyProjects extends StatelessWidget {
  const _EmptyProjects();

  @override
  Widget build(BuildContext context) {
    final l10n = AppL10n.of(context);
    return LayoutBuilder(
      builder: (context, constraints) => SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        child: ConstrainedBox(
          constraints: BoxConstraints(minHeight: constraints.maxHeight),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              AnimatedIllustration(
                frames: turntableFrames(emptySequence),
                width: 180,
                height: 180,
                semanticLabel: l10n.emptyArtLabel,
              ),
              EmptyState(
                title: l10n.projectsEmptyTitle,
                description: l10n.projectsEmptyBody,
                actionLabel: l10n.projectsNew,
                onAction: () => showCreateProjectSheet(context),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProjectList extends ConsumerWidget {
  const _ProjectList({required this.state});

  final ProjectsState state;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final footer = state.hasMore || state.loadingMore;
    return ListView.builder(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.only(bottom: 96),
      itemCount: state.items.length + (footer ? 1 : 0),
      itemBuilder: (context, index) {
        if (index == state.items.length) {
          if (state.loadMoreFailed) {
            return TextButton(
              onPressed: () => ref.read(projectsProvider.notifier).loadMore(),
              child: Text(l10n.projectsLoadMoreFailed),
            );
          }
          // Building the footer means the user scrolled to the end: fetch the next page.
          Future.microtask(
            () => ref.read(projectsProvider.notifier).loadMore(),
          );
          return const Padding(
            padding: EdgeInsets.all(XfamSpace.s4),
            child: Center(child: CircularProgressIndicator()),
          );
        }
        return _ProjectTile(project: state.items[index]);
      },
    );
  }
}

class _ProjectTile extends StatelessWidget {
  const _ProjectTile({required this.project});

  final Project project;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      key: Key('project-${project.id}'),
      title: Text(project.name),
      subtitle: project.description == null || project.description!.isEmpty
          ? null
          : Text(
              project.description!,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
      trailing: MoneyText(project.budget),
      onTap: () => context.push('/projects/${project.id}'),
    );
  }
}
