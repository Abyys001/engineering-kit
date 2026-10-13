// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_health_response.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

GetHealthResponse _$GetHealthResponseFromJson(Map<String, dynamic> json) =>
    GetHealthResponse(
      status: Status.fromJson(json['status'] as String),
      db: json['db'] as String,
      cache: json['cache'] as String,
    );

Map<String, dynamic> _$GetHealthResponseToJson(GetHealthResponse instance) =>
    <String, dynamic>{
      'status': instance.status.toJson(),
      'db': instance.db,
      'cache': instance.cache,
    };
