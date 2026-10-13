// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'notification_inbox.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

NotificationInbox _$NotificationInboxFromJson(Map<String, dynamic> json) =>
    NotificationInbox(
      items: (json['items'] as List<dynamic>)
          .map((e) => NotificationItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      unread: (json['unread'] as num).toInt(),
      nextCursor: json['nextCursor'] as String?,
    );

Map<String, dynamic> _$NotificationInboxToJson(NotificationInbox instance) =>
    <String, dynamic>{
      'items': instance.items.map((e) => e.toJson()).toList(),
      'unread': instance.unread,
      'nextCursor': ?instance.nextCursor,
    };
