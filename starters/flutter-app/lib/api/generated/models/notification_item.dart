// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

part 'notification_item.g.dart';

@JsonSerializable()
class NotificationItem {
  const NotificationItem({
    required this.id,
    required this.workflow,
    required this.title,
    required this.body,
    required this.actionUrl,
    required this.readAt,
    required this.createdAt,
  });

  factory NotificationItem.fromJson(Map<String, Object?> json) =>
      _$NotificationItemFromJson(json);

  final String id;
  final String workflow;
  final String title;
  final String body;
  final String? actionUrl;
  final String? readAt;
  final String createdAt;

  Map<String, Object?> toJson() => _$NotificationItemToJson(this);
}
