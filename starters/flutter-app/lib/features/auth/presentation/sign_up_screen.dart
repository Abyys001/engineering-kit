import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../core/network/problem_exception.dart';
import '../../../l10n/app_localizations.dart';
import '../../shared/error_text.dart';
import '../data/session_controller.dart';
import '../domain/validators.dart';
import 'auth_scaffold.dart';

class SignUpScreen extends ConsumerStatefulWidget {
  const SignUpScreen({super.key});

  @override
  ConsumerState<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends ConsumerState<SignUpScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final signedIn = await ref
          .read(sessionProvider.notifier)
          .signUp(
            name: _name.text.trim(),
            email: _email.text.trim(),
            password: _password.text,
          );
      if (!signedIn && mounted) {
        showXfamSnackBar(
          context,
          message: AppL10n.of(context).verifyEmailSent,
          tone: XfamTone.success,
        );
        context.go('/sign-in');
      }
    } on ProblemException catch (e) {
      if (mounted) setState(() => _error = errorText(context, e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppL10n.of(context);
    return AuthScaffold(
      title: l10n.signUpTitle,
      children: [
        Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                key: const Key('name'),
                controller: _name,
                textInputAction: TextInputAction.next,
                autofillHints: const [AutofillHints.name],
                decoration: InputDecoration(labelText: l10n.nameLabel),
                validator: (v) => validateRequired(v, l10n.nameRequired),
              ),
              const SizedBox(height: XfamSpace.s3),
              TextFormField(
                key: const Key('email'),
                controller: _email,
                keyboardType: TextInputType.emailAddress,
                textInputAction: TextInputAction.next,
                autofillHints: const [AutofillHints.newUsername],
                decoration: InputDecoration(labelText: l10n.emailLabel),
                validator: (v) => validateEmail(l10n, v),
              ),
              const SizedBox(height: XfamSpace.s3),
              TextFormField(
                key: const Key('password'),
                controller: _password,
                obscureText: true,
                autofillHints: const [AutofillHints.newPassword],
                onFieldSubmitted: (_) => _submit(),
                decoration: InputDecoration(labelText: l10n.passwordLabel),
                validator: (v) => validatePassword(l10n, v, checkLength: true),
              ),
            ],
          ),
        ),
        const SizedBox(height: XfamSpace.s4),
        if (_error != null) FormError(_error!),
        FilledButton(
          key: const Key('sign-up'),
          onPressed: _busy ? null : _submit,
          child: Text(l10n.signUpAction),
        ),
        TextButton(
          onPressed: _busy ? null : () => context.go('/sign-in'),
          child: Text(l10n.haveAccountPrompt),
        ),
      ],
    );
  }
}
