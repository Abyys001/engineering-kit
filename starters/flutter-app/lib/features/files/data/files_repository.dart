import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../api/generated/export.dart';
import '../../../core/network/problem_exception.dart';
import '../../../core/providers.dart';

/// Server-side scan lifecycle of an upload (`file.status`).
enum FileStatus {
  pending,
  scanning,
  clean,
  infected,
  failed;

  static FileStatus parse(String wire) => FileStatus.values.firstWhere(
    (s) => s.name == wire,
    orElse: () => FileStatus.failed,
  );

  /// Still changing server-side: keep polling.
  bool get inFlight => this == pending || this == scanning;
}

@immutable
class UploadResult {
  const UploadResult({required this.fileId, required this.status});

  final String fileId;
  final FileStatus status;
}

/// presign -> PUT bytes -> complete -> poll, as the backend's file-storage
/// module expects (bytes never pass through the API).
class FilesRepository {
  FilesRepository(
    this._api, {
    Dio? storageDio,
    this.pollInterval = const Duration(seconds: 1),
    this.maxPolls = 30,
  }) : // The signed URL points at object storage: no cookies, no Origin, no idempotency header.
       _storage = storageDio ?? Dio();

  final FilesApi _api;
  final Dio _storage;
  final Duration pollInterval;
  final int maxPolls;

  static const _mimeByExtension = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'webp': 'image/webp',
    'avif': 'image/avif',
    'pdf': 'application/pdf',
    'csv': 'text/csv',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  };

  static String contentTypeFor(String filename, [String? reported]) {
    if (reported != null && reported.isNotEmpty) return reported;
    final ext = filename.contains('.')
        ? filename.split('.').last.toLowerCase()
        : '';
    return _mimeByExtension[ext] ?? 'application/octet-stream';
  }

  /// Reports each state change through [onStatus]; returns the final result.
  /// A scan still running after [maxPolls] polls is reported as its last status.
  Future<UploadResult> upload({
    required String filename,
    required String contentType,
    required Uint8List bytes,
    void Function(FileStatus status)? onStatus,
    void Function(double fraction)? onProgress,
  }) async {
    final ticket = await guardApi(
      () => _api.filesControllerCreateUpload(
        body: CreateUploadRequest(
          filename: filename,
          contentType: contentType,
          size: bytes.length,
        ),
      ),
    );
    onStatus?.call(FileStatus.pending);

    try {
      await _storage.request<void>(
        ticket.uploadUrl,
        data: bytes,
        options: Options(method: ticket.method, headers: ticket.headers),
        onSendProgress: (sent, total) {
          if (total > 0) onProgress?.call(sent / total);
        },
      );
    } on DioException catch (e) {
      throw ProblemException.fromDio(e);
    }

    final completed = await guardApi(
      () => _api.filesControllerComplete(id: ticket.fileId),
    );
    var status = FileStatus.parse(completed.status);
    onStatus?.call(status);

    for (var i = 0; i < maxPolls && status.inFlight; i++) {
      await Future<void>.delayed(pollInterval);
      final info = await guardApi(
        () => _api.filesControllerGet(id: ticket.fileId),
      );
      final next = FileStatus.parse(info.status);
      if (next != status) onStatus?.call(next);
      status = next;
    }
    return UploadResult(fileId: ticket.fileId, status: status);
  }
}

final filesRepositoryProvider = Provider(
  (ref) => FilesRepository(ref.watch(filesApiProvider)),
);
