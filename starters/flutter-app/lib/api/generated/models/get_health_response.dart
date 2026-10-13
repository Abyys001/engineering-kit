// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'status.dart';

part 'get_health_response.g.dart';

@JsonSerializable()
class GetHealthResponse {
  const GetHealthResponse({
    required this.status,
    required this.db,
    required this.cache,
  });

  factory GetHealthResponse.fromJson(Map<String, Object?> json) =>
      _$GetHealthResponseFromJson(json);

  final Status status;
  final String db;
  final String cache;

  Map<String, Object?> toJson() => _$GetHealthResponseToJson(this);
}
