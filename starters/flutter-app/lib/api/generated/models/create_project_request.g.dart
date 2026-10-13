// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_project_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

CreateProjectRequest _$CreateProjectRequestFromJson(
  Map<String, dynamic> json,
) => CreateProjectRequest(
  name: json['name'] as String,
  budget: Money.fromJson(json['budget'] as Map<String, dynamic>),
  description: json['description'] as String?,
);

Map<String, dynamic> _$CreateProjectRequestToJson(
  CreateProjectRequest instance,
) => <String, dynamic>{
  'name': instance.name,
  'description': ?instance.description,
  'budget': instance.budget.toJson(),
};
