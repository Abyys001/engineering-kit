// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'money.dart';

part 'create_project_request.g.dart';

@JsonSerializable()
class CreateProjectRequest {
  const CreateProjectRequest({
    required this.name,
    required this.budget,
    this.description,
  });

  factory CreateProjectRequest.fromJson(Map<String, Object?> json) =>
      _$CreateProjectRequestFromJson(json);

  final String name;
  final String? description;
  final Money budget;

  Map<String, Object?> toJson() => _$CreateProjectRequestToJson(this);
}
