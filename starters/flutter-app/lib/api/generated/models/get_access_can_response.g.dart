// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_access_can_response.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

GetAccessCanResponse _$GetAccessCanResponseFromJson(
  Map<String, dynamic> json,
) => GetAccessCanResponse(
  can: json['can'] as bool,
  reason: json['reason'] as String?,
);

Map<String, dynamic> _$GetAccessCanResponseToJson(
  GetAccessCanResponse instance,
) => <String, dynamic>{'can': instance.can, 'reason': ?instance.reason};
