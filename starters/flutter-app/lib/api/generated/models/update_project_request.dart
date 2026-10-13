// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'money.dart';

part 'update_project_request.g.dart';

@JsonSerializable()
class UpdateProjectRequest {
  const UpdateProjectRequest({this.name, this.description, this.budget});

  factory UpdateProjectRequest.fromJson(Map<String, Object?> json) =>
      _$UpdateProjectRequestFromJson(json);

  final String? name;
  final String? description;
  final Money? budget;

  Map<String, Object?> toJson() => _$UpdateProjectRequestToJson(this);
}
