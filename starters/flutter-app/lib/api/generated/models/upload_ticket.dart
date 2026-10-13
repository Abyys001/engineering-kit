// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'upload_ticket.g.dart';

@JsonSerializable()
class UploadTicket {
  const UploadTicket({
    required this.fileId,
    required this.uploadUrl,
    required this.method,
    required this.headers,
    required this.expiresIn,
  });

  factory UploadTicket.fromJson(Map<String, Object?> json) =>
      _$UploadTicketFromJson(json);

  final String fileId;
  final String uploadUrl;
  final String method;
  final Map<String, String> headers;
  final int expiresIn;

  Map<String, Object?> toJson() => _$UploadTicketToJson(this);
}
