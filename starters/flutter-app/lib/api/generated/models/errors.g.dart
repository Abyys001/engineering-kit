// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'errors.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Errors _$ErrorsFromJson(Map<String, dynamic> json) => Errors(
  path: json['path'] as String,
  message: json['message'] as String,
  code: json['code'] as String?,
);

Map<String, dynamic> _$ErrorsToJson(Errors instance) => <String, dynamic>{
  'path': instance.path,
  'message': instance.message,
  'code': ?instance.code,
};
