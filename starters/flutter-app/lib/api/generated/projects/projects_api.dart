// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint, unused_import, invalid_annotation_target, unnecessary_import

import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';

import '../models/create_project_request.dart';
import '../models/project.dart';
import '../models/project_page.dart';
import '../models/update_project_request.dart';

part 'projects_api.g.dart';

@RestApi()
abstract class ProjectsApi {
  factory ProjectsApi(Dio dio, {String? baseUrl}) = _ProjectsApi;

  @GET('/projects')
  Future<ProjectPage> projectsControllerList({
    @Query('limit') int? limit = 20,
    @Query('before') String? before,
  });

  /// [idempotencyKey] - Retry-safe creation (8–128 URL-safe chars)
  @POST('/projects')
  Future<Project> projectsControllerCreate({
    @Body() required CreateProjectRequest body,
    @Header('Idempotency-Key') String? idempotencyKey,
  });

  @GET('/projects/{id}')
  Future<Project> projectsControllerGet({@Path('id') required String id});

  @PATCH('/projects/{id}')
  Future<Project> projectsControllerUpdate({
    @Path('id') required String id,
    @Body() required UpdateProjectRequest body,
  });

  @DELETE('/projects/{id}')
  Future<void> projectsControllerRemove({@Path('id') required String id});
}
