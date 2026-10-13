// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'problem.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Problem _$ProblemFromJson(Map<String, dynamic> json) => Problem(
  type: json['type'] as String,
  title: json['title'] as String,
  status: (json['status'] as num).toInt(),
  detail: json['detail'] as String?,
  instance: json['instance'] as String?,
  requestId: json['requestId'] as String?,
  errors: (json['errors'] as List<dynamic>?)
      ?.map((e) => Errors.fromJson(e as Map<String, dynamic>))
      .toList(),
);

Map<String, dynamic> _$ProblemToJson(Problem instance) => <String, dynamic>{
  'type': instance.type,
  'title': instance.title,
  'status': instance.status,
  'detail': ?instance.detail,
  'instance': ?instance.instance,
  'requestId': ?instance.requestId,
  'errors': ?instance.errors?.map((e) => e.toJson()).toList(),
};
