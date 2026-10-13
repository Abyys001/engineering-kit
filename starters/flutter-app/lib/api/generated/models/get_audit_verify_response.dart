// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'get_audit_verify_response.g.dart';

@JsonSerializable()
class GetAuditVerifyResponse {
  const GetAuditVerifyResponse({
    required this.ok,
    required this.events,
    this.brokenAtSeq,
  });

  factory GetAuditVerifyResponse.fromJson(Map<String, Object?> json) =>
      _$GetAuditVerifyResponseFromJson(json);

  final bool ok;
  final int events;
  final int? brokenAtSeq;

  Map<String, Object?> toJson() => _$GetAuditVerifyResponseToJson(this);
}
