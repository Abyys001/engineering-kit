import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/core/network/problem_exception.dart';
import 'package:kit_app/features/projects/data/projects_repository.dart';
import 'package:kit_app/features/projects/domain/project.dart';
import 'package:kit_app/features/projects/presentation/projects_screen.dart';
import 'package:kit_ui/kit_ui.dart';
import 'package:mocktail/mocktail.dart';

import '../support/pump_app.dart';

class MockProjectsRepository extends Mock implements ProjectsRepository {}

Project project(String id, {String amount = '1250.00'}) => Project(
  id: id,
  name: 'Project $id',
  description: 'About $id',
  budget: Money(amount: amount, currency: 'USD', minorUnits: 2),
  createdAt: DateTime.utc(2026),
);

void main() {
  late MockProjectsRepository repo;

  setUp(() => repo = MockProjectsRepository());

  Future<void> pump(
    WidgetTester tester, {
    Locale locale = const Locale('en'),
  }) => pumpApp(
    tester,
    const ProjectsScreen(),
    locale: locale,
    overrides: [projectsRepositoryProvider.overrideWithValue(repo)],
  );

  testWidgets(
    'empty list shows the illustrated empty state with a create action',
    (tester) async {
      when(() => repo.list(limit: any(named: 'limit'))).thenAnswer(
        (_) async => const KeysetPage<Project>(items: [], nextCursor: null),
      );
      await pump(tester);
      await tester.pump();

      expect(find.text('No projects yet'), findsOneWidget);
      expect(find.byType(AnimatedIllustration), findsOneWidget);
      expect(find.byType(EmptyState), findsOneWidget);
      expect(find.text('New project'), findsWidgets);
    },
  );

  testWidgets('data list renders names and formatted budgets', (tester) async {
    when(() => repo.list(limit: any(named: 'limit'))).thenAnswer(
      (_) async => KeysetPage(
        items: [
          project('a'),
          project('b', amount: '5.00'),
        ],
        nextCursor: null,
      ),
    );
    await pump(tester);
    await tester.pump();

    expect(find.text('Project a'), findsOneWidget);
    expect(find.text('Project b'), findsOneWidget);
    expect(find.byType(MoneyText), findsNWidgets(2));
    expect(find.textContaining('1,250.00'), findsOneWidget);
    expect(find.byType(EmptyState), findsNothing);
  });

  testWidgets(
    'scrolling to the end loads the next keyset page with the cursor',
    (tester) async {
      final first = [for (var i = 0; i < 20; i++) project('p$i')];
      when(() => repo.list(limit: any(named: 'limit'))).thenAnswer(
        (_) async => KeysetPage(items: first, nextCursor: 'cursor-19'),
      );
      when(
        () => repo.list(
          before: 'cursor-19',
          limit: any(named: 'limit'),
        ),
      ).thenAnswer(
        (_) async => KeysetPage(items: [project('last')], nextCursor: null),
      );
      await pump(tester);
      await tester.pump();

      await tester.dragUntilVisible(
        find.byKey(const Key('project-last')),
        find.byType(ListView),
        const Offset(0, -300),
      );
      await tester.pump();

      verify(
        () => repo.list(
          before: 'cursor-19',
          limit: any(named: 'limit'),
        ),
      ).called(1);
      expect(find.byKey(const Key('project-last')), findsOneWidget);
    },
  );

  testWidgets('load failure shows ErrorState and retry refetches', (
    tester,
  ) async {
    var failing = true;
    when(() => repo.list(limit: any(named: 'limit'))).thenAnswer((_) async {
      if (failing) throw const ProblemException(title: 'Boom', status: 500);
      return KeysetPage(items: [project('a')], nextCursor: null);
    });
    await pump(tester);
    await tester.pump();
    await tester.pump();

    expect(find.byType(ErrorState), findsOneWidget);
    failing = false;
    await tester.tap(find.text('Retry'));
    await tester.pump();
    await tester.pump();

    expect(find.text('Project a'), findsOneWidget);
    expect(find.byType(ErrorState), findsNothing);
  });

  testWidgets('renders RTL with Persian copy', (tester) async {
    when(() => repo.list(limit: any(named: 'limit'))).thenAnswer(
      (_) async => const KeysetPage<Project>(items: [], nextCursor: null),
    );
    await pump(tester, locale: const Locale('fa'));
    await tester.pump();

    expect(find.text('هنوز پروژه‌ای نیست'), findsOneWidget);
    expect(
      Directionality.of(tester.element(find.byType(Scaffold))),
      TextDirection.rtl,
    );
  });
}
