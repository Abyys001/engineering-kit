// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';

import '../models/complete_upload_result.dart';
import '../models/create_upload_request.dart';
import '../models/download_url.dart';
import '../models/file_info.dart';
import '../models/upload_ticket.dart';
import '../models/variant.dart';

part 'files_api.g.dart';

@RestApi()
abstract class FilesApi {
  factory FilesApi(Dio dio, {String? baseUrl}) = _FilesApi;

  @POST('/files/uploads')
  Future<UploadTicket> filesControllerCreateUpload({
    @Body() required CreateUploadRequest body,
  });

  @POST('/files/{id}/complete')
  Future<CompleteUploadResult> filesControllerComplete({
    @Path('id') required String id,
  });

  @GET('/files/{id}')
  Future<FileInfo> filesControllerGet({@Path('id') required String id});

  /// [variant] - Image width; omit for the original
  @GET('/files/{id}/download')
  Future<DownloadUrl> filesControllerDownload({
    @Path('id') required String id,
    @Query('variant') Variant? variant,
  });
}
