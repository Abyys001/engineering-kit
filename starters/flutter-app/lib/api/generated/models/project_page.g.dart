// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'project_page.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

ProjectPage _$ProjectPageFromJson(Map<String, dynamic> json) => ProjectPage(
  items: (json['items'] as List<dynamic>)
      .map((e) => Project.fromJson(e as Map<String, dynamic>))
      .toList(),
  nextCursor: json['nextCursor'] as String?,
);

Map<String, dynamic> _$ProjectPageToJson(ProjectPage instance) =>
    <String, dynamic>{
      'items': instance.items.map((e) => e.toJson()).toList(),
      'nextCursor': ?instance.nextCursor,
    };
