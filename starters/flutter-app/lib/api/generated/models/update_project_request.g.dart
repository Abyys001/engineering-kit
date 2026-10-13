// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_project_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

UpdateProjectRequest _$UpdateProjectRequestFromJson(
  Map<String, dynamic> json,
) => UpdateProjectRequest(
  name: json['name'] as String?,
  description: json['description'] as String?,
  budget: json['budget'] == null
      ? null
      : Money.fromJson(json['budget'] as Map<String, dynamic>),
);

Map<String, dynamic> _$UpdateProjectRequestToJson(
  UpdateProjectRequest instance,
) => <String, dynamic>{
  'name': ?instance.name,
  'description': ?instance.description,
  'budget': ?instance.budget?.toJson(),
};
