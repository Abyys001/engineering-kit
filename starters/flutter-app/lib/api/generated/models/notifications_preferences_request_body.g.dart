// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'notifications_preferences_request_body.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

NotificationsPreferencesRequestBody
_$NotificationsPreferencesRequestBodyFromJson(Map<String, dynamic> json) =>
    NotificationsPreferencesRequestBody(
      workflow: json['workflow'] as String,
      channel: Channel.fromJson(json['channel'] as String),
      enabled: json['enabled'] as bool,
    );

Map<String, dynamic> _$NotificationsPreferencesRequestBodyToJson(
  NotificationsPreferencesRequestBody instance,
) => <String, dynamic>{
  'workflow': instance.workflow,
  'channel': instance.channel.toJson(),
  'enabled': instance.enabled,
};
