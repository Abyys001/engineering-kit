// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_audit_response.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

GetAuditResponse _$GetAuditResponseFromJson(Map<String, dynamic> json) =>
    GetAuditResponse(
      id: json['id'] as String,
      tenantId: json['tenantId'] as String,
      seq: (json['seq'] as num).toInt(),
      actorId: json['actorId'] as String?,
      action: json['action'] as String,
      targetType: json['targetType'] as String,
      targetId: json['targetId'] as String?,
      data: json['data'] as Map<String, dynamic>,
      createdAt: json['createdAt'] as String,
      prevHash: json['prevHash'] as String,
      hash: json['hash'] as String,
    );

Map<String, dynamic> _$GetAuditResponseToJson(GetAuditResponse instance) =>
    <String, dynamic>{
      'id': instance.id,
      'tenantId': instance.tenantId,
      'seq': instance.seq,
      'actorId': ?instance.actorId,
      'action': instance.action,
      'targetType': instance.targetType,
      'targetId': ?instance.targetId,
      'data': instance.data,
      'createdAt': instance.createdAt,
      'prevHash': instance.prevHash,
      'hash': instance.hash,
    };
