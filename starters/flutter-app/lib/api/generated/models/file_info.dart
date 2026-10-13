// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'file_info.g.dart';

@JsonSerializable()
class FileInfo {
  const FileInfo({
    required this.id,
    required this.filename,
    required this.contentType,
    required this.sizeBytes,
    required this.status,
    required this.variants,
  });

  factory FileInfo.fromJson(Map<String, Object?> json) =>
      _$FileInfoFromJson(json);

  final String id;
  final String filename;
  final String contentType;
  final int sizeBytes;

  /// pending | scanning | clean | infected | failed
  final String status;
  final List<String> variants;

  Map<String, Object?> toJson() => _$FileInfoToJson(this);
}
