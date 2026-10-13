// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:json_annotation/json_annotation.dart';

import 'notification_item.dart';

part 'notification_inbox.g.dart';

@JsonSerializable()
class NotificationInbox {
  const NotificationInbox({
    required this.items,
    required this.unread,
    required this.nextCursor,
  });

  factory NotificationInbox.fromJson(Map<String, Object?> json) =>
      _$NotificationInboxFromJson(json);

  final List<NotificationItem> items;
  final int unread;
  final String? nextCursor;

  Map<String, Object?> toJson() => _$NotificationInboxToJson(this);
}
