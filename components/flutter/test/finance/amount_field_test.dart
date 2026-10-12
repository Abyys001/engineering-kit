import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

import '../support/pump_app.dart';

void main() {
  testWidgets(
    'normalizeDigitsToAscii converts Persian and Arabic-Indic digits',
    (tester) async {
      expect(normalizeDigitsToAscii('۱۲۳٫۴۵'), '123.45');
      expect(normalizeDigitsToAscii('١٢٣٫٤٥'), '123.45');
      expect(normalizeDigitsToAscii('1,234.5'), '1234.5');
    },
  );

  testWidgets('AmountField groups digits and reports canonical ASCII value', (
    tester,
  ) async {
    String? lastValue;
    await pumpXfamApp(tester, AmountField(onChanged: (v) => lastValue = v));

    await tester.enterText(find.byType(TextField), '1234');
    await tester.pump();

    expect(lastValue, '1234');
    expect(find.text('1,234'), findsOneWidget);
  });

  testWidgets('AmountField caps fraction digits at maxDecimals', (
    tester,
  ) async {
    String? lastValue;
    await pumpXfamApp(tester, AmountField(onChanged: (v) => lastValue = v));

    await tester.enterText(find.byType(TextField), '10.999');
    await tester.pump();

    expect(lastValue, '10.99');
  });

  testWidgets('AmountField displays Persian digits under fa locale', (
    tester,
  ) async {
    await pumpXfamApp(
      tester,
      AmountField(onChanged: (_) {}),
      locale: const Locale('fa'),
    );

    await tester.enterText(find.byType(TextField), '12');
    await tester.pump();

    expect(find.text('۱۲'), findsOneWidget);
  });
}
