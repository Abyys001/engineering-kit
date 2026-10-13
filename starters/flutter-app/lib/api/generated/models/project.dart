// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'money.dart';

part 'project.g.dart';

@JsonSerializable()
class Project {
  const Project({
    required this.id,
    required this.name,
    required this.description,
    required this.budget,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Project.fromJson(Map<String, Object?> json) =>
      _$ProjectFromJson(json);

  final String id;
  final String name;
  final String? description;
  final Money budget;
  final String createdAt;
  final String updatedAt;

  Map<String, Object?> toJson() => _$ProjectToJson(this);
}
