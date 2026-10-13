import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../api/generated/export.dart';

/// Overridden in `main()` once async setup (cookie jar, prefs) is done, and in
/// tests with stubs.
final dioProvider = Provider<Dio>(
  (ref) => throw UnimplementedError('dioProvider must be overridden'),
);

final sharedPreferencesProvider = Provider<SharedPreferences>(
  (ref) =>
      throw UnimplementedError('sharedPreferencesProvider must be overridden'),
);

/// False after a transport failure, true after any HTTP answer (see ApiInterceptor).
final reachabilityProvider = Provider<ValueNotifier<bool>>(
  (ref) => ValueNotifier<bool>(true),
);

final projectsApiProvider = Provider(
  (ref) => ProjectsApi(ref.watch(dioProvider)),
);
final notificationsApiProvider = Provider(
  (ref) => NotificationsApi(ref.watch(dioProvider)),
);
final filesApiProvider = Provider((ref) => FilesApi(ref.watch(dioProvider)));
final accessApiProvider = Provider((ref) => AccessApi(ref.watch(dioProvider)));
