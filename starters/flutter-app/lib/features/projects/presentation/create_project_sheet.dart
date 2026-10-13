import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kit_ui/kit_ui.dart';
import 'package:uuid/uuid.dart';

import '../../../core/network/problem_exception.dart';
import '../../../l10n/app_localizations.dart';
import '../../auth/domain/validators.dart';
import '../../shared/error_text.dart';
import '../../shared/money_codec.dart';
import '../data/projects_controller.dart';
import '../data/projects_repository.dart';

Future<void> showCreateProjectSheet(BuildContext context) =>
    showXfamBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (_) => const _CreateProjectForm(),
    );

class _CreateProjectForm extends ConsumerStatefulWidget {
  const _CreateProjectForm();

  @override
  ConsumerState<_CreateProjectForm> createState() => _CreateProjectFormState();
}

class _CreateProjectFormState extends ConsumerState<_CreateProjectForm> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _description = TextEditingController();

  /// One key per sheet: a retry after a timeout or double tap reuses it, so the
  /// server creates the project once.
  final _idempotencyKey = const Uuid().v4();
  String _currency = 'USD';
  String _amount = '';
  bool _busy = false;
  String? _error;
  String? _budgetError;

  @override
  void dispose() {
    _name.dispose();
    _description.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final l10n = AppL10n.of(context);
    final formOk = _formKey.currentState!.validate();
    final minor = minorFromAmount(_amount, _currency);
    setState(
      () => _budgetError = minor == null ? l10n.projectBudgetRequired : null,
    );
    if (!formOk || minor == null) return;

    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final project = await ref
          .read(projectsRepositoryProvider)
          .create(
            name: _name.text.trim(),
            description: _description.text.trim().isEmpty
                ? null
                : _description.text.trim(),
            minor: minor,
            currency: _currency,
            idempotencyKey: _idempotencyKey,
          );
      ref.read(projectsProvider.notifier).prepend(project);
      if (!mounted) return;
      Navigator.of(context).pop();
      showXfamSnackBar(
        context,
        message: l10n.projectCreated,
        tone: XfamTone.success,
      );
    } on ProblemException catch (e) {
      if (mounted) setState(() => _error = errorText(context, e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppL10n.of(context);
    return SingleChildScrollView(
      padding: const EdgeInsets.all(XfamSpace.s4),
      child: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              l10n.createProjectTitle,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: XfamSpace.s4),
            TextFormField(
              key: const Key('project-name'),
              controller: _name,
              textInputAction: TextInputAction.next,
              decoration: InputDecoration(labelText: l10n.projectNameLabel),
              validator: (v) => validateRequired(v, l10n.projectNameRequired),
            ),
            const SizedBox(height: XfamSpace.s3),
            TextFormField(
              key: const Key('project-description'),
              controller: _description,
              maxLines: 2,
              decoration: InputDecoration(
                labelText: l10n.projectDescriptionLabel,
              ),
            ),
            const SizedBox(height: XfamSpace.s3),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: AmountField(
                    key: ValueKey('amount-$_currency'),
                    label: l10n.projectBudgetLabel,
                    currency: _currency,
                    maxDecimals: exponentFor(_currency),
                    onChanged: (v) => _amount = v,
                  ),
                ),
                const SizedBox(width: XfamSpace.s3),
                DropdownButton<String>(
                  value: _currency,
                  items: [
                    for (final c in currencyExponents.keys)
                      DropdownMenuItem(value: c, child: Text(c)),
                  ],
                  onChanged: _busy
                      ? null
                      : (c) => setState(() => _currency = c ?? _currency),
                ),
              ],
            ),
            if (_budgetError != null)
              Padding(
                padding: const EdgeInsets.only(top: XfamSpace.s1),
                child: Text(
                  _budgetError!,
                  style: TextStyle(color: Theme.of(context).colorScheme.error),
                ),
              ),
            const SizedBox(height: XfamSpace.s4),
            if (_error != null)
              Padding(
                padding: const EdgeInsets.only(bottom: XfamSpace.s3),
                child: Text(
                  _error!,
                  style: TextStyle(color: Theme.of(context).colorScheme.error),
                ),
              ),
            FilledButton(
              key: const Key('create-project'),
              onPressed: _busy ? null : _submit,
              child: Text(l10n.createAction),
            ),
            const SizedBox(height: XfamSpace.s2),
          ],
        ),
      ),
    );
  }
}
