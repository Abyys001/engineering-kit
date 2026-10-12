import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

import '../support/pump_app.dart';

const _labels = {
  XfamPhase.request: 'Request',
  XfamPhase.verification: 'Verify',
  XfamPhase.payment: 'Pay',
  XfamPhase.review: 'Review',
  XfamPhase.transfer: 'Transfer',
  XfamPhase.done: 'Done',
};

void main() {
  testWidgets('renders a step for every phase with its label', (tester) async {
    await pumpXfamApp(
      tester,
      const RequestProgress(currentPhase: XfamPhase.payment, labels: _labels),
    );

    for (final label in _labels.values) {
      expect(find.text(label), findsOneWidget);
    }
  });

  testWidgets('marks the current step with an error icon when hasError', (
    tester,
  ) async {
    await pumpXfamApp(
      tester,
      const RequestProgress(
        currentPhase: XfamPhase.payment,
        labels: _labels,
        hasError: true,
      ),
    );

    expect(find.byIcon(Icons.close), findsOneWidget);
  });

  testWidgets('marks completed steps before the current phase', (tester) async {
    await pumpXfamApp(
      tester,
      const RequestProgress(currentPhase: XfamPhase.review, labels: _labels),
    );

    // request, verification, payment are before review -> 3 check icons.
    expect(find.byIcon(Icons.check), findsNWidgets(3));
  });
}
