// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';

import '../models/get_access_can_response.dart';
import '../models/permissions_response.dart';

part 'access_api.g.dart';

@RestApi()
abstract class AccessApi {
  factory AccessApi(Dio dio, {String? baseUrl}) = _AccessApi;

  @GET('/access/permissions')
  Future<PermissionsResponse> accessControllerList();

  @GET('/access/can')
  Future<GetAccessCanResponse> accessControllerCan({
    @Query('resource') required String resource,
    @Query('action') required String action,
  });
}
