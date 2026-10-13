import 'package:dio/browser.dart';
import 'package:dio/dio.dart';

/// The browser stores the cookie; XHR must opt in to sending it cross-origin
/// (backend CORS already allows credentials for trusted origins).
Future<void> attachSessionCookies(Dio dio) async {
  dio.httpClientAdapter = BrowserHttpClientAdapter(withCredentials: true);
}
