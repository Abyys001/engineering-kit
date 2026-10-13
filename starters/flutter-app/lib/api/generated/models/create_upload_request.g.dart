// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_upload_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

CreateUploadRequest _$CreateUploadRequestFromJson(Map<String, dynamic> json) =>
    CreateUploadRequest(
      filename: json['filename'] as String,
      contentType: json['contentType'] as String,
      size: (json['size'] as num).toInt(),
    );

Map<String, dynamic> _$CreateUploadRequestToJson(
  CreateUploadRequest instance,
) => <String, dynamic>{
  'filename': instance.filename,
  'contentType': instance.contentType,
  'size': instance.size,
};
