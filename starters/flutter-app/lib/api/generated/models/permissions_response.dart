// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'permissions_response.g.dart';

@JsonSerializable()
class PermissionsResponse {
  const PermissionsResponse({
    required this.tenantId,
    required this.permissions,
  });

  factory PermissionsResponse.fromJson(Map<String, Object?> json) =>
      _$PermissionsResponseFromJson(json);

  final String? tenantId;
  final List<String> permissions;

  Map<String, Object?> toJson() => _$PermissionsResponseToJson(this);
}
