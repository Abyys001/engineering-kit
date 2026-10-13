import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../core/network/problem_exception.dart';
import '../../../l10n/app_localizations.dart';
import '../../shared/error_text.dart';
import '../data/auth_repository.dart';
import '../data/session_controller.dart';
import '../domain/validators.dart';
import 'auth_scaffold.dart';

class SignInScreen extends ConsumerStatefulWidget {
  const SignInScreen({super.key});

  @override
  ConsumerState<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends ConsumerState<SignInScreen> {
  final _formKey = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _busy = false;
  String? _error;
  String? _info;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _run(Future<String?> Function() action) async {
    setState(() {
      _busy = true;
      _error = null;
      _info = null;
    });
    try {
      final info = await action();
      if (mounted) setState(() => _info = info);
    } on ProblemException catch (e) {
      if (!mounted) return;
      final l10n = AppL10n.of(context);
      setState(
        () => _error = e.code == 'EMAIL_NOT_VERIFIED'
            ? l10n.emailNotVerified
            : errorText(context, e),
      );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _signIn() {
    if (!_formKey.currentState!.validate()) return;
    _run(() async {
      await ref
          .read(sessionProvider.notifier)
          .signIn(email: _email.text.trim(), password: _password.text);
      return null; // the router redirects once the session loads
    });
  }

  void _magicLink() {
    final l10n = AppL10n.of(context);
    if (validateEmail(l10n, _email.text) != null) {
      _formKey.currentState!.validate();
      return;
    }
    _run(() async {
      await ref
          .read(authRepositoryProvider)
          .requestMagicLink(_email.text.trim());
      return l10n.magicLinkSent;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppL10n.of(context);
    return AuthScaffold(
      title: l10n.signInTitle,
      subtitle: l10n.signInSubtitle,
      children: [
        Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                key: const Key('email'),
                controller: _email,
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                textInputAction: TextInputAction.next,
                decoration: InputDecoration(labelText: l10n.emailLabel),
                validator: (v) => validateEmail(l10n, v),
              ),
              const SizedBox(height: XfamSpace.s3),
              TextFormField(
                key: const Key('password'),
                controller: _password,
                obscureText: true,
                autofillHints: const [AutofillHints.password],
                onFieldSubmitted: (_) => _signIn(),
                decoration: InputDecoration(labelText: l10n.passwordLabel),
                validator: (v) => validatePassword(l10n, v),
              ),
            ],
          ),
        ),
        const SizedBox(height: XfamSpace.s4),
        if (_error != null) FormError(_error!),
        if (_info != null)
          Padding(
            padding: const EdgeInsets.only(bottom: XfamSpace.s3),
            child: Text(_info!, textAlign: TextAlign.center),
          ),
        FilledButton(
          key: const Key('sign-in'),
          onPressed: _busy ? null : _signIn,
          child: _busy ? const _Spinner() : Text(l10n.signInAction),
        ),
        const SizedBox(height: XfamSpace.s2),
        OutlinedButton(
          key: const Key('magic-link'),
          onPressed: _busy ? null : _magicLink,
          child: Text(l10n.magicLinkAction),
        ),
        TextButton(
          onPressed: _busy ? null : () => context.go('/sign-up'),
          child: Text(l10n.noAccountPrompt),
        ),
      ],
    );
  }
}

class _Spinner extends StatelessWidget {
  const _Spinner();

  @override
  Widget build(BuildContext context) => const SizedBox.square(
    dimension: 20,
    child: CircularProgressIndicator(strokeWidth: 2),
  );
}
