// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'get_audit_response.g.dart';

@JsonSerializable()
class GetAuditResponse {
  const GetAuditResponse({
    required this.id,
    required this.tenantId,
    required this.seq,
    required this.actorId,
    required this.action,
    required this.targetType,
    required this.targetId,
    required this.data,
    required this.createdAt,
    required this.prevHash,
    required this.hash,
  });

  factory GetAuditResponse.fromJson(Map<String, Object?> json) =>
      _$GetAuditResponseFromJson(json);

  final String id;
  final String tenantId;
  final int seq;
  final String? actorId;
  final String action;
  final String targetType;
  final String? targetId;
  final Map<String, dynamic> data;
  final String createdAt;
  final String prevHash;
  final String hash;

  Map<String, Object?> toJson() => _$GetAuditResponseToJson(this);
}
