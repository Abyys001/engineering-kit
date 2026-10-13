import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../l10n/app_localizations.dart';
import '../data/session_controller.dart';

/// Shown while the session loads; offers a retry when the server is unreachable.
class SplashScreen extends ConsumerWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppL10n.of(context);
    final session = ref.watch(sessionProvider);
    return Scaffold(
      body: session.hasError
          ? ErrorState(
              title: l10n.splashFailed,
              retryLabel: l10n.retry,
              onRetry: () => ref.invalidate(sessionProvider),
            )
          : const Center(child: CircularProgressIndicator()),
    );
  }
}
