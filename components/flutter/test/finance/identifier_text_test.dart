import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

import '../support/pump_app.dart';

void main() {
  testWidgets('groups the value into 4-character blocks', (tester) async {
    await pumpXfamApp(tester, const IdentifierText('DE89370400440532013000'));

    expect(find.text('DE89 3704 0044 0532 0130 00'), findsOneWidget);
  });

  testWidgets('masks all but the last visibleTail characters', (tester) async {
    const value = '4111111111111234';
    await pumpXfamApp(tester, const IdentifierText(value, masked: true));

    const maskedLength = value.length - 4;
    final expected = '${'•' * maskedLength}${value.substring(maskedLength)}';
    final grouped = StringBuffer();
    for (var i = 0; i < expected.length; i++) {
      if (i > 0 && i % 4 == 0) grouped.write(' ');
      grouped.write(expected[i]);
    }

    expect(find.text(grouped.toString()), findsOneWidget);
  });

  testWidgets('shows a copy button and unmasked value when copyable', (
    tester,
  ) async {
    await pumpXfamApp(
      tester,
      const IdentifierText('123456789', copyable: true, groupSize: 3),
    );

    expect(find.text('123 456 789'), findsOneWidget);
    expect(find.byIcon(lucideIcon('copy')), findsOneWidget);
  });
}
