// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'notification_item.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

NotificationItem _$NotificationItemFromJson(Map<String, dynamic> json) =>
    NotificationItem(
      id: json['id'] as String,
      workflow: json['workflow'] as String,
      title: json['title'] as String,
      body: json['body'] as String,
      actionUrl: json['actionUrl'] as String?,
      readAt: json['readAt'] as String?,
      createdAt: json['createdAt'] as String,
    );

Map<String, dynamic> _$NotificationItemToJson(NotificationItem instance) =>
    <String, dynamic>{
      'id': instance.id,
      'workflow': instance.workflow,
      'title': instance.title,
      'body': instance.body,
      'actionUrl': ?instance.actionUrl,
      'readAt': ?instance.readAt,
      'createdAt': instance.createdAt,
    };
