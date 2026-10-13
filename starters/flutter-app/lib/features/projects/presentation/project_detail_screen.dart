import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../l10n/app_localizations.dart';
import '../../files/data/files_repository.dart';
import '../../files/data/uploads_controller.dart';
import '../../shared/error_text.dart';
import '../data/projects_controller.dart';

class ProjectDetailScreen extends ConsumerWidget {
  const ProjectDetailScreen({super.key, required this.projectId});

  final String projectId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final project = ref.watch(projectProvider(projectId));
    return Scaffold(
      appBar: AppBar(title: Text(project.value?.name ?? '')),
      body: project.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => ErrorState(
          title: l10n.genericError,
          description: errorText(context, e),
          retryLabel: l10n.retry,
          onRetry: () => ref.invalidate(projectProvider(projectId)),
        ),
        data: (p) => ListView(
          padding: const EdgeInsets.all(XfamSpace.s4),
          children: [
            if (p.description != null && p.description!.isNotEmpty) ...[
              Text(
                p.description!,
                style: Theme.of(context).textTheme.bodyLarge,
              ),
              const SizedBox(height: XfamSpace.s4),
            ],
            Text(
              l10n.projectBudget,
              style: Theme.of(context).textTheme.labelLarge,
            ),
            MoneyText(
              p.budget,
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: XfamSpace.s6),
            _FilesSection(projectId: projectId),
          ],
        ),
      ),
    );
  }
}

class _FilesSection extends ConsumerWidget {
  const _FilesSection({required this.projectId});

  final String projectId;

  Future<void> _pick(WidgetRef ref) async {
    final picked = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (picked == null) return;
    final bytes = await picked.readAsBytes();
    await ref
        .read(uploadsProvider(projectId).notifier)
        .upload(
          filename: picked.name,
          contentType: FilesRepository.contentTypeFor(
            picked.name,
            picked.mimeType,
          ),
          bytes: bytes,
        );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final uploads = ref.watch(uploadsProvider(projectId));
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                l10n.filesTitle,
                style: Theme.of(context).textTheme.titleMedium,
              ),
            ),
            OutlinedButton.icon(
              key: const Key('upload-file'),
              onPressed: () => _pick(ref),
              icon: const XfamIcon('upload'),
              label: Text(l10n.filesUpload),
            ),
          ],
        ),
        const SizedBox(height: XfamSpace.s2),
        if (uploads.isEmpty)
          Text(l10n.filesEmpty, style: Theme.of(context).textTheme.bodyMedium)
        else
          for (final item in uploads) _UploadTile(item: item),
      ],
    );
  }
}

class _UploadTile extends StatelessWidget {
  const _UploadTile({required this.item});

  final UploadItem item;

  XfamStatus get _status => item.failed
      ? XfamStatus.cancelled
      : switch (item.status) {
          FileStatus.pending => XfamStatus.draft,
          FileStatus.scanning => XfamStatus.processing,
          FileStatus.clean => XfamStatus.completed,
          FileStatus.infected => XfamStatus.rejected,
          FileStatus.failed => XfamStatus.cancelled,
        };

  @override
  Widget build(BuildContext context) {
    final l10n = AppL10n.of(context);
    final label = item.failed
        ? l10n.fileStatusFailed
        : switch (item.status) {
            FileStatus.pending => l10n.fileStatusPending,
            FileStatus.scanning => l10n.fileStatusScanning,
            FileStatus.clean => l10n.fileStatusClean,
            FileStatus.infected => l10n.fileStatusInfected,
            FileStatus.failed => l10n.fileStatusFailed,
          };
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: const XfamIcon('file-text'),
      title: Text(item.filename, maxLines: 1, overflow: TextOverflow.ellipsis),
      subtitle: item.failed
          ? Text(item.error!.message)
          : item.busy
          ? LinearProgressIndicator(
              value: item.status == FileStatus.pending ? item.progress : null,
            )
          : null,
      trailing: StatusBadge(status: _status, label: label, dense: true),
    );
  }
}
