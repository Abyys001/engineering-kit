// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'errors.g.dart';

@JsonSerializable()
class Errors {
  const Errors({required this.path, required this.message, this.code});

  factory Errors.fromJson(Map<String, Object?> json) => _$ErrorsFromJson(json);

  final String path;
  final String message;
  final String? code;

  Map<String, Object?> toJson() => _$ErrorsToJson(this);
}
