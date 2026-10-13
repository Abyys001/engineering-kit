// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';

import '../models/get_notifications_workflows_response.dart';
import '../models/mark_read_result.dart';
import '../models/notification_inbox.dart';
import '../models/notification_preference.dart';
import '../models/notifications_preferences_request_body.dart';
import '../models/unread_only.dart';

part 'notifications_api.g.dart';

@RestApi()
abstract class NotificationsApi {
  factory NotificationsApi(Dio dio, {String? baseUrl}) = _NotificationsApi;

  @GET('/notifications')
  Future<NotificationInbox> notificationsControllerInbox({
    @Query('limit') int? limit = 20,
    @Query('before') String? before,
    @Query('unreadOnly') UnreadOnly? unreadOnly,
  });

  @POST('/notifications/read-all')
  Future<MarkReadResult> notificationsControllerReadAll();

  @POST('/notifications/{id}/read')
  Future<MarkReadResult> notificationsControllerRead({
    @Path('id') required String id,
  });

  @GET('/notifications/workflows')
  Future<List<GetNotificationsWorkflowsResponse>>
  notificationsControllerWorkflows();

  @GET('/notifications/preferences')
  Future<List<NotificationPreference>> notificationsControllerPreferences();

  @PUT('/notifications/preferences')
  Future<List<NotificationPreference>> notificationsControllerSetPreference({
    @Body() required NotificationsPreferencesRequestBody body,
  });
}
