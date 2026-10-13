// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'mark_read_result.g.dart';

@JsonSerializable()
class MarkReadResult {
  const MarkReadResult({required this.updated});

  factory MarkReadResult.fromJson(Map<String, Object?> json) =>
      _$MarkReadResultFromJson(json);

  final int updated;

  Map<String, Object?> toJson() => _$MarkReadResultToJson(this);
}
