// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'notification_preference.g.dart';

@JsonSerializable()
class NotificationPreference {
  const NotificationPreference({
    required this.workflow,
    required this.channel,
    required this.enabled,
  });

  factory NotificationPreference.fromJson(Map<String, Object?> json) =>
      _$NotificationPreferenceFromJson(json);

  final String workflow;
  final String channel;
  final bool enabled;

  Map<String, Object?> toJson() => _$NotificationPreferenceToJson(this);
}
