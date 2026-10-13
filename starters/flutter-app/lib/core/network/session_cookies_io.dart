import 'package:cookie_jar/cookie_jar.dart';
import 'package:dio/dio.dart';
import 'package:dio_cookie_manager/dio_cookie_manager.dart';
import 'package:path_provider/path_provider.dart';

/// Persists the Better Auth session cookie on disk, so the user stays signed in
/// across launches (the cookie's own expiry still applies).
Future<void> attachSessionCookies(Dio dio) async {
  final dir = await getApplicationSupportDirectory();
  final jar = PersistCookieJar(storage: FileStorage('${dir.path}/cookies'));
  dio.interceptors.add(CookieManager(jar));
}
