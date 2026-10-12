import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

import 'support/pump_app.dart';

void main() {
  Finder transformsUnder(Finder ancestor) =>
      find.descendant(of: ancestor, matching: find.byType(Transform));

  testWidgets('directional XfamIcon mirrors under RTL, not under LTR', (
    tester,
  ) async {
    await pumpXfamApp(tester, const XfamIcon('send'));
    expect(transformsUnder(find.byType(XfamIcon)), findsNothing);

    await pumpXfamApp(
      tester,
      const XfamIcon('send'),
      locale: const Locale('fa'),
    );
    final transform = tester.widget<Transform>(
      transformsUnder(find.byType(XfamIcon)),
    );
    // Transform.flip(flipX: true) negates the matrix's x-scale (storage[0]).
    expect(transform.transform.storage[0], -1.0);
  });

  testWidgets('non-directional XfamIcon never mirrors', (tester) async {
    await pumpXfamApp(
      tester,
      const XfamIcon('wallet'),
      locale: const Locale('fa'),
    );
    expect(transformsUnder(find.byType(XfamIcon)), findsNothing);
  });

  testWidgets('MoneyText stays LTR (isolated) inside an RTL ancestor', (
    tester,
  ) async {
    await pumpXfamApp(
      tester,
      const MoneyText(Money(amount: '1234.5', currency: 'AED', minorUnits: 2)),
      locale: const Locale('ar'),
    );

    final directionality = tester.widget<Directionality>(
      find
          .ancestor(
            of: find.byType(Text),
            matching: find.byType(Directionality),
          )
          .first,
    );
    expect(directionality.textDirection, TextDirection.ltr);
  });

  testWidgets(
    'AdaptiveScaffold NavigationBar renders under RTL without overflow',
    (tester) async {
      tester.view.physicalSize = const Size(400, 800);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);

      await pumpXfamApp(
        tester,
        AdaptiveScaffold(
          destinations: const [
            XfamDestination(
              icon: Icon(Icons.home_outlined),
              selectedIcon: Icon(Icons.home),
              label: 'خانه',
            ),
            XfamDestination(
              icon: Icon(Icons.person_outline),
              selectedIcon: Icon(Icons.person),
              label: 'پروفایل',
            ),
          ],
          selectedIndex: 0,
          onDestinationSelected: (_) {},
          bodyBuilder: (context) => const Center(child: Text('بدنه')),
        ),
        locale: const Locale('fa'),
      );

      expect(tester.takeException(), isNull);
      expect(find.text('خانه'), findsOneWidget);
    },
  );

  testWidgets(
    'StatusBadge renders without overflow at 200% text scale under RTL',
    (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          locale: const Locale('fa'),
          theme: buildXfamTheme(
            brightness: Brightness.light,
            locale: const Locale('fa'),
          ),
          home: const MediaQuery(
            data: MediaQueryData(textScaler: TextScaler.linear(2.0)),
            child: Directionality(
              textDirection: TextDirection.rtl,
              child: Material(
                child: StatusBadge(
                  status: XfamStatus.underReview,
                  label: 'در حال بررسی',
                ),
              ),
            ),
          ),
        ),
      );

      expect(tester.takeException(), isNull);
    },
  );
}
