import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kit_ui/kit_ui.dart';

import '../../../core/network/problem_exception.dart';
import '../../../l10n/app_localizations.dart';
import '../../shared/error_text.dart';
import '../data/session_controller.dart';
import 'auth_scaffold.dart' show FormError;
import '../domain/validators.dart';

/// Pick an existing workspace (Better Auth organization = tenant) or create one.
class OrgScreen extends ConsumerStatefulWidget {
  const OrgScreen({super.key});

  @override
  ConsumerState<OrgScreen> createState() => _OrgScreenState();
}

class _OrgScreenState extends ConsumerState<OrgScreen> {
  final _formKey = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _slug = TextEditingController();
  bool _slugEdited = false;
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _name.dispose();
    _slug.dispose();
    super.dispose();
  }

  Future<void> _run(Future<void> Function() action) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await action();
    } on ProblemException catch (e) {
      if (mounted) setState(() => _error = errorText(context, e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppL10n.of(context);
    final orgs = ref.watch(organizationsProvider);
    final session = ref.watch(sessionProvider).value;
    final canClose = session?.ready ?? false;
    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.orgTitle),
        leading: canClose
            ? BackButton(onPressed: () => context.go('/settings'))
            : null,
        automaticallyImplyLeading: false,
      ),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 480),
            child: ListView(
              padding: const EdgeInsets.all(XfamSpace.s4),
              children: [
                Text(
                  l10n.orgSubtitle,
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
                const SizedBox(height: XfamSpace.s4),
                orgs.when(
                  loading: () =>
                      const Center(child: CircularProgressIndicator()),
                  error: (e, _) => ErrorState(
                    title: errorText(context, e),
                    retryLabel: l10n.retry,
                    onRetry: () => ref.invalidate(organizationsProvider),
                  ),
                  data: (list) => list.isEmpty
                      ? const SizedBox.shrink()
                      : Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              l10n.orgYourWorkspaces,
                              style: Theme.of(context).textTheme.titleMedium,
                            ),
                            for (final org in list)
                              ListTile(
                                key: Key('org-${org.id}'),
                                title: Text(org.name),
                                subtitle: Text(org.slug),
                                selected: org.id == session?.tenantId,
                                trailing: const XfamIcon('chevron-right'),
                                onTap: _busy
                                    ? null
                                    : () => _run(() async {
                                        await ref
                                            .read(sessionProvider.notifier)
                                            .selectOrganization(org.id);
                                        if (context.mounted) {
                                          context.go('/projects');
                                        }
                                      }),
                              ),
                            const Divider(height: XfamSpace.s8),
                          ],
                        ),
                ),
                Text(
                  l10n.orgCreateHeading,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: XfamSpace.s3),
                Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      TextFormField(
                        key: const Key('org-name'),
                        controller: _name,
                        textInputAction: TextInputAction.next,
                        decoration: InputDecoration(
                          labelText: l10n.orgNameLabel,
                        ),
                        validator: (v) =>
                            validateRequired(v, l10n.orgNameRequired),
                        onChanged: (v) {
                          if (!_slugEdited) _slug.text = slugify(v);
                        },
                      ),
                      const SizedBox(height: XfamSpace.s3),
                      TextFormField(
                        key: const Key('org-slug'),
                        controller: _slug,
                        decoration: InputDecoration(
                          labelText: l10n.orgSlugLabel,
                        ),
                        validator: (v) => validateSlug(l10n, v),
                        onChanged: (_) => _slugEdited = true,
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: XfamSpace.s4),
                if (_error != null) FormError(_error!),
                FilledButton(
                  key: const Key('org-create'),
                  onPressed: _busy
                      ? null
                      : () {
                          if (!_formKey.currentState!.validate()) return;
                          _run(() async {
                            await ref
                                .read(sessionProvider.notifier)
                                .createOrganization(
                                  name: _name.text.trim(),
                                  slug: _slug.text.trim(),
                                );
                            ref.invalidate(organizationsProvider);
                            if (context.mounted) context.go('/projects');
                          });
                        },
                  child: Text(l10n.orgCreateAction),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
