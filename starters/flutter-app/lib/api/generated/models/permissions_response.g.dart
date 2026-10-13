// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'permissions_response.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

PermissionsResponse _$PermissionsResponseFromJson(Map<String, dynamic> json) =>
    PermissionsResponse(
      tenantId: json['tenantId'] as String?,
      permissions: (json['permissions'] as List<dynamic>)
          .map((e) => e as String)
          .toList(),
    );

Map<String, dynamic> _$PermissionsResponseToJson(
  PermissionsResponse instance,
) => <String, dynamic>{
  'tenantId': ?instance.tenantId,
  'permissions': instance.permissions,
};
