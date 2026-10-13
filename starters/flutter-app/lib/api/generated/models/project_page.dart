// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'project.dart';

part 'project_page.g.dart';

@JsonSerializable()
class ProjectPage {
  const ProjectPage({required this.items, required this.nextCursor});

  factory ProjectPage.fromJson(Map<String, Object?> json) =>
      _$ProjectPageFromJson(json);

  final List<Project> items;
  final String? nextCursor;

  Map<String, Object?> toJson() => _$ProjectPageToJson(this);
}
