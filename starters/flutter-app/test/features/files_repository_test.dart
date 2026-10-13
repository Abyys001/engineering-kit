import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/api/generated/export.dart' show FilesApi;
import 'package:kit_app/core/network/problem_exception.dart';
import 'package:kit_app/features/files/data/files_repository.dart';

import '../support/fake_adapter.dart';

void main() {
  late FakeAdapter api;
  late FakeAdapter storage;
  late List<String> scanStatuses;
  late FilesRepository repo;

  setUp(() {
    scanStatuses = ['scanning', 'scanning', 'clean'];
    api = FakeAdapter((o) {
      if (o.path == '/files/uploads') {
        return jsonBody({
          'fileId': 'f1',
          'uploadUrl': 'http://storage.test/bucket/key?sig=1',
          'method': 'PUT',
          'headers': {'content-type': 'image/png'},
          'expiresIn': 300,
        }, status: 201);
      }
      if (o.path == '/files/f1/complete') {
        return jsonBody({'fileId': 'f1', 'status': 'scanning'}, status: 201);
      }
      return jsonBody({
        'id': 'f1',
        'filename': 'a.png',
        'contentType': 'image/png',
        'sizeBytes': 3,
        'status': scanStatuses.removeAt(0),
        'variants': <String>[],
      });
    });
    storage = FakeAdapter((_) => ResponseBody.fromString('', 200));
    repo = FilesRepository(
      FilesApi(testDio(api)),
      storageDio: Dio()..httpClientAdapter = storage,
      pollInterval: Duration.zero,
    );
  });

  test(
    'presigns, PUTs the bytes to the signed URL, completes, polls until clean',
    () async {
      final seen = <FileStatus>[];
      final result = await repo.upload(
        filename: 'a.png',
        contentType: 'image/png',
        bytes: Uint8List.fromList([1, 2, 3]),
        onStatus: seen.add,
      );

      expect(api.requests.first.data, {
        'filename': 'a.png',
        'contentType': 'image/png',
        'size': 3,
      });
      final put = storage.requests.single;
      expect(put.method, 'PUT');
      expect(put.uri.toString(), 'http://storage.test/bucket/key?sig=1');
      expect(put.headers['content-type'], 'image/png');
      expect(put.data, Uint8List.fromList([1, 2, 3]));

      expect(result.status, FileStatus.clean);
      expect(result.fileId, 'f1');
      expect(seen, [FileStatus.pending, FileStatus.scanning, FileStatus.clean]);
    },
  );

  test('stops polling after maxPolls and reports the last status', () async {
    scanStatuses = List.generate(10, (_) => 'scanning');
    repo = FilesRepository(
      FilesApi(testDio(api)),
      storageDio: Dio()..httpClientAdapter = storage,
      pollInterval: Duration.zero,
      maxPolls: 2,
    );
    final result = await repo.upload(
      filename: 'a.png',
      contentType: 'image/png',
      bytes: Uint8List(3),
    );
    expect(result.status, FileStatus.scanning);
    expect(scanStatuses.length, 8);
  });

  test(
    'a rejected presign is a ProblemException and nothing is uploaded',
    () async {
      api.handler = (_) => problemBody({
        'type': 'about:blank',
        'title': 'Bad Request',
        'status': 400,
        'detail': 'content type is not allowed',
      });
      await expectLater(
        repo.upload(
          filename: 'a.exe',
          contentType: 'application/x-msdownload',
          bytes: Uint8List(3),
        ),
        throwsA(
          isA<ProblemException>().having(
            (p) => p.detail,
            'detail',
            contains('not allowed'),
          ),
        ),
      );
      expect(storage.requests, isEmpty);
    },
  );

  test('contentTypeFor prefers the reported type, then the extension', () {
    expect(FilesRepository.contentTypeFor('x.JPG'), 'image/jpeg');
    expect(FilesRepository.contentTypeFor('x.bin', 'image/avif'), 'image/avif');
    expect(FilesRepository.contentTypeFor('x'), 'application/octet-stream');
  });
}
