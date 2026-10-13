// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';

import '../models/get_audit_response.dart';
import '../models/get_audit_verify_response.dart';

part 'audit_api.g.dart';

@RestApi()
abstract class AuditApi {
  factory AuditApi(Dio dio, {String? baseUrl}) = _AuditApi;

  @GET('/audit')
  Future<List<GetAuditResponse>> auditControllerList({
    @Query('limit') int? limit = 50,
    @Query('beforeSeq') int? beforeSeq,
    @Query('targetType') String? targetType,
    @Query('targetId') String? targetId,
  });

  @GET('/audit/verify')
  Future<GetAuditVerifyResponse> auditControllerVerify();
}
