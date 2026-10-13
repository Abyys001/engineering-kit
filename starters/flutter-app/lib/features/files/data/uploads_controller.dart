import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/problem_exception.dart';
import 'files_repository.dart';

@immutable
class UploadItem {
  const UploadItem({
    required this.localId,
    required this.filename,
    required this.status,
    this.fileId,
    this.progress = 0,
    this.error,
  });

  final int localId;
  final String filename;
  final FileStatus status;
  final String? fileId;
  final double progress;
  final ProblemException? error;

  bool get failed => error != null;
  bool get busy => error == null && status.inFlight;

  UploadItem copyWith({
    FileStatus? status,
    String? fileId,
    double? progress,
    ProblemException? error,
  }) => UploadItem(
    localId: localId,
    filename: filename,
    status: status ?? this.status,
    fileId: fileId ?? this.fileId,
    progress: progress ?? this.progress,
    error: error ?? this.error,
  );
}

/// Uploads started from one project screen. The backend does not link files to
/// projects, so this list is session state, not fetched data.
class UploadsController extends Notifier<List<UploadItem>> {
  UploadsController(this.scope);

  /// Project id the list belongs to (family key).
  final String scope;
  var _nextId = 0;

  @override
  List<UploadItem> build() => const [];

  Future<void> upload({
    required String filename,
    required String contentType,
    required Uint8List bytes,
  }) async {
    final localId = _nextId++;
    state = [
      UploadItem(
        localId: localId,
        filename: filename,
        status: FileStatus.pending,
      ),
      ...state,
    ];
    void update(UploadItem Function(UploadItem) f) =>
        state = [for (final i in state) i.localId == localId ? f(i) : i];

    try {
      final result = await ref
          .read(filesRepositoryProvider)
          .upload(
            filename: filename,
            contentType: contentType,
            bytes: bytes,
            onStatus: (s) => update((i) => i.copyWith(status: s)),
            onProgress: (p) => update((i) => i.copyWith(progress: p)),
          );
      update(
        (i) => i.copyWith(
          status: result.status,
          fileId: result.fileId,
          progress: 1,
        ),
      );
    } on ProblemException catch (e) {
      update((i) => i.copyWith(error: e));
    }
  }
}

final uploadsProvider =
    NotifierProvider.family<UploadsController, List<UploadItem>, String>(
      UploadsController.new,
    );
