// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_audit_verify_response.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

GetAuditVerifyResponse _$GetAuditVerifyResponseFromJson(
  Map<String, dynamic> json,
) => GetAuditVerifyResponse(
  ok: json['ok'] as bool,
  events: (json['events'] as num).toInt(),
  brokenAtSeq: (json['brokenAtSeq'] as num?)?.toInt(),
);

Map<String, dynamic> _$GetAuditVerifyResponseToJson(
  GetAuditVerifyResponse instance,
) => <String, dynamic>{
  'ok': instance.ok,
  'events': instance.events,
  'brokenAtSeq': ?instance.brokenAtSeq,
};
