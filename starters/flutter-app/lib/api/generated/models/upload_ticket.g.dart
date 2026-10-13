// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'upload_ticket.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

UploadTicket _$UploadTicketFromJson(Map<String, dynamic> json) => UploadTicket(
  fileId: json['fileId'] as String,
  uploadUrl: json['uploadUrl'] as String,
  method: json['method'] as String,
  headers: Map<String, String>.from(json['headers'] as Map),
  expiresIn: (json['expiresIn'] as num).toInt(),
);

Map<String, dynamic> _$UploadTicketToJson(UploadTicket instance) =>
    <String, dynamic>{
      'fileId': instance.fileId,
      'uploadUrl': instance.uploadUrl,
      'method': instance.method,
      'headers': instance.headers,
      'expiresIn': instance.expiresIn,
    };
