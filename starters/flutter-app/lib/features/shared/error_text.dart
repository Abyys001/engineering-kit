import 'package:flutter/widgets.dart';

import '../../core/network/problem_exception.dart';
import '../../l10n/app_localizations.dart';

/// User-facing text for any error coming out of a repository.
String errorText(BuildContext context, Object error) {
  final l10n = AppL10n.of(context);
  if (error is ProblemException) {
    // Transport failures have no server-written message worth showing.
    return error.isNetwork ? l10n.splashFailed : error.message;
  }
  return l10n.genericError;
}
