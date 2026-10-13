// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'complete_upload_result.g.dart';

@JsonSerializable()
class CompleteUploadResult {
  const CompleteUploadResult({required this.fileId, required this.status});

  factory CompleteUploadResult.fromJson(Map<String, Object?> json) =>
      _$CompleteUploadResultFromJson(json);

  final String fileId;
  final String status;

  Map<String, Object?> toJson() => _$CompleteUploadResultToJson(this);
}
