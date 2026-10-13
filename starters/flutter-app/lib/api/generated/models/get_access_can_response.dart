// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'get_access_can_response.g.dart';

@JsonSerializable()
class GetAccessCanResponse {
  const GetAccessCanResponse({required this.can, this.reason});

  factory GetAccessCanResponse.fromJson(Map<String, Object?> json) =>
      _$GetAccessCanResponseFromJson(json);

  final bool can;
  final String? reason;

  Map<String, Object?> toJson() => _$GetAccessCanResponseToJson(this);
}
