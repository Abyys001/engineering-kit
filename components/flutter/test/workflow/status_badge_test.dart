import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

import '../support/pump_app.dart';

void main() {
  testWidgets(
    'renders every XfamStatus with its Lucide icon and a semantics label',
    (tester) async {
      for (final status in XfamStatus.values) {
        await pumpXfamApp(
          tester,
          StatusBadge(status: status, label: status.wire),
        );
        await tester.pump();

        expect(
          find.text(status.wire),
          findsOneWidget,
          reason: 'label for ${status.name}',
        );
        expect(
          find.byIcon(lucideIcon(status.icon)),
          findsOneWidget,
          reason: 'icon for ${status.name}',
        );

        final semantics = tester.widget<Semantics>(
          find
              .descendant(
                of: find.byType(StatusBadge),
                matching: find.byType(Semantics),
              )
              .first,
        );
        expect(semantics.properties.label, contains(status.wire));
      }
    },
  );

  testWidgets('dense badge uses smaller icon size', (tester) async {
    await pumpXfamApp(
      tester,
      const StatusBadge(
        status: XfamStatus.completed,
        label: 'Completed',
        dense: true,
      ),
    );

    final icon = tester.widget<Icon>(
      find.byIcon(lucideIcon(XfamStatus.completed.icon)),
    );
    expect(icon.size, XfamSize.iconSm);
  });
}
