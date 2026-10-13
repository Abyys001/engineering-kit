// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'download_url.g.dart';

@JsonSerializable()
class DownloadUrl {
  const DownloadUrl({required this.url, required this.expiresIn});

  factory DownloadUrl.fromJson(Map<String, Object?> json) =>
      _$DownloadUrlFromJson(json);

  final String url;
  final int expiresIn;

  Map<String, Object?> toJson() => _$DownloadUrlToJson(this);
}
