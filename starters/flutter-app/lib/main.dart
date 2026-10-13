import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app.dart';
import 'core/config/env.dart';
import 'core/network/dio_factory.dart';
import 'core/providers.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final reachability = ValueNotifier<bool>(true);
  final dio = await buildDio(
    baseUrl: Env.apiUrl,
    appOrigin: Env.appOrigin,
    onReachability: ({required reachable}) => reachability.value = reachable,
  );
  final prefs = await SharedPreferences.getInstance();

  runApp(
    ProviderScope(
      // A failed request already has a retry button; Riverpod's automatic
      // provider retry would only repeat it silently.
      retry: (_, _) => null,
      overrides: [
        dioProvider.overrideWithValue(dio),
        sharedPreferencesProvider.overrideWithValue(prefs),
        reachabilityProvider.overrideWithValue(reachability),
      ],
      child: const App(),
    ),
  );
}
