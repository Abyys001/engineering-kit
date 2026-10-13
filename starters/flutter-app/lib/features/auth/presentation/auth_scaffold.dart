import 'package:flutter/material.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../l10n/app_localizations.dart';
import '../../shared/art.dart';

/// Shared frame for sign-in / sign-up: onboarding artwork above a centered,
/// width-capped form column.
class AuthScaffold extends StatelessWidget {
  const AuthScaffold({
    super.key,
    required this.title,
    this.subtitle,
    required this.children,
  });

  final String title;
  final String? subtitle;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    final colors = Theme.of(context).extension<XfamColors>()!;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(XfamSpace.s6),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Center(
                    child: AnimatedIllustration(
                      frames: turntableFrames(welcomeSequence),
                      width: 160,
                      height: 160,
                      semanticLabel: AppL10n.of(context).welcomeArtLabel,
                    ),
                  ),
                  const SizedBox(height: XfamSpace.s4),
                  Text(
                    title,
                    style: text.headlineMedium,
                    textAlign: TextAlign.center,
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: XfamSpace.s1),
                    Text(
                      subtitle!,
                      style: text.bodyMedium?.copyWith(color: colors.fgMuted),
                      textAlign: TextAlign.center,
                    ),
                  ],
                  const SizedBox(height: XfamSpace.s6),
                  ...children,
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Inline form-level error under the fields.
class FormError extends StatelessWidget {
  const FormError(this.message, {super.key});

  final String message;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).extension<XfamColors>()!;
    return Padding(
      padding: const EdgeInsets.only(bottom: XfamSpace.s3),
      child: Semantics(
        liveRegion: true,
        child: Text(message, style: TextStyle(color: colors.danger)),
      ),
    );
  }
}
