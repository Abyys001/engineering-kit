// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'channel.dart';

part 'notifications_preferences_request_body.g.dart';

@JsonSerializable()
class NotificationsPreferencesRequestBody {
  const NotificationsPreferencesRequestBody({
    required this.workflow,
    required this.channel,
    required this.enabled,
  });

  factory NotificationsPreferencesRequestBody.fromJson(
    Map<String, Object?> json,
  ) => _$NotificationsPreferencesRequestBodyFromJson(json);

  final String workflow;
  final Channel channel;
  final bool enabled;

  Map<String, Object?> toJson() =>
      _$NotificationsPreferencesRequestBodyToJson(this);
}
