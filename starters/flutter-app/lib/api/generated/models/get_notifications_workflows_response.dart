// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'channels.dart';

part 'get_notifications_workflows_response.g.dart';

@JsonSerializable()
class GetNotificationsWorkflowsResponse {
  const GetNotificationsWorkflowsResponse({
    required this.key,
    required this.name,
    required this.channels,
  });

  factory GetNotificationsWorkflowsResponse.fromJson(
    Map<String, Object?> json,
  ) => _$GetNotificationsWorkflowsResponseFromJson(json);

  final String key;
  final String name;
  final List<Channels> channels;

  Map<String, Object?> toJson() =>
      _$GetNotificationsWorkflowsResponseToJson(this);
}
