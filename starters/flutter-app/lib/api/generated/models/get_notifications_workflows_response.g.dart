// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_notifications_workflows_response.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

GetNotificationsWorkflowsResponse _$GetNotificationsWorkflowsResponseFromJson(
  Map<String, dynamic> json,
) => GetNotificationsWorkflowsResponse(
  key: json['key'] as String,
  name: json['name'] as String,
  channels: (json['channels'] as List<dynamic>)
      .map((e) => Channels.fromJson(e as String))
      .toList(),
);

Map<String, dynamic> _$GetNotificationsWorkflowsResponseToJson(
  GetNotificationsWorkflowsResponse instance,
) => <String, dynamic>{
  'key': instance.key,
  'name': instance.name,
  'channels': instance.channels.map((e) => e.toJson()).toList(),
};
