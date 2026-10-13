// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'errors.dart';

part 'problem.g.dart';

@JsonSerializable()
class Problem {
  const Problem({
    required this.type,
    required this.title,
    required this.status,
    this.detail,
    this.instance,
    this.requestId,
    this.errors,
  });

  factory Problem.fromJson(Map<String, Object?> json) =>
      _$ProblemFromJson(json);

  final String type;
  final String title;
  final int status;
  final String? detail;
  final String? instance;
  final String? requestId;
  final List<Errors>? errors;

  Map<String, Object?> toJson() => _$ProblemToJson(this);
}
