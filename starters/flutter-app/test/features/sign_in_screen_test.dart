import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:kit_app/core/network/problem_exception.dart';
import 'package:kit_app/features/auth/data/auth_repository.dart';
import 'package:kit_app/features/auth/data/session_controller.dart';
import 'package:kit_app/features/auth/domain/auth_models.dart';
import 'package:kit_app/features/auth/presentation/sign_in_screen.dart';
import 'package:mocktail/mocktail.dart';

import '../support/pump_app.dart';

class MockAuthRepository extends Mock implements AuthRepository {}

class SignedOutSession extends SessionController {
  @override
  Future<SessionState> build() async => SessionState.signedOut;
}

void main() {
  late MockAuthRepository repo;

  setUp(() => repo = MockAuthRepository());

  Future<void> pump(WidgetTester tester) => pumpApp(
    tester,
    const SignInScreen(),
    overrides: [authRepositoryProvider.overrideWithValue(repo)],
    session: SignedOutSession.new,
  );

  Future<void> fill(
    WidgetTester tester, {
    String email = '',
    String password = '',
  }) async {
    await tester.enterText(find.byKey(const Key('email')), email);
    await tester.enterText(find.byKey(const Key('password')), password);
  }

  testWidgets('empty form shows required errors and does not call the API', (
    tester,
  ) async {
    await pump(tester);
    await tester.ensureVisible(find.byKey(const Key('sign-in')));
    await tester.tap(find.byKey(const Key('sign-in')));
    await tester.pump();

    expect(find.text('Enter your email'), findsOneWidget);
    expect(find.text('Enter your password'), findsOneWidget);
    verifyNever(
      () => repo.signInEmail(
        email: any(named: 'email'),
        password: any(named: 'password'),
      ),
    );
  });

  testWidgets('malformed email is rejected client-side', (tester) async {
    await pump(tester);
    await fill(tester, email: 'not-an-email', password: 'whatever-pass');
    await tester.ensureVisible(find.byKey(const Key('sign-in')));
    await tester.tap(find.byKey(const Key('sign-in')));
    await tester.pump();

    expect(find.text('Enter a valid email address'), findsOneWidget);
    verifyNever(
      () => repo.signInEmail(
        email: any(named: 'email'),
        password: any(named: 'password'),
      ),
    );
  });

  testWidgets('valid credentials call sign-in with the trimmed email', (
    tester,
  ) async {
    when(
      () => repo.signInEmail(
        email: any(named: 'email'),
        password: any(named: 'password'),
      ),
    ).thenAnswer(
      (_) async => const AuthUser(id: 'u', email: 'a@b.co', name: 'Ada'),
    );
    when(() => repo.currentUser()).thenAnswer((_) async => null);
    await pump(tester);
    await fill(tester, email: ' a@b.co ', password: 'correct-horse');
    await tester.ensureVisible(find.byKey(const Key('sign-in')));
    await tester.tap(find.byKey(const Key('sign-in')));
    await tester.pump();

    verify(() => repo.signInEmail(email: 'a@b.co', password: 'correct-horse'))
        .called(1);
  });

  testWidgets('unverified email shows the verification message', (
    tester,
  ) async {
    when(
      () => repo.signInEmail(
        email: any(named: 'email'),
        password: any(named: 'password'),
      ),
    ).thenThrow(
      const ProblemException(
        title: 'x',
        status: 403,
        code: 'EMAIL_NOT_VERIFIED',
      ),
    );
    await pump(tester);
    await fill(tester, email: 'a@b.co', password: 'correct-horse');
    await tester.ensureVisible(find.byKey(const Key('sign-in')));
    await tester.tap(find.byKey(const Key('sign-in')));
    await tester.pump();
    await tester.pump();

    expect(
      find.text('Verify your email first. We sent you a link.'),
      findsOneWidget,
    );
  });

  testWidgets('magic link needs a valid email, then requests the link', (
    tester,
  ) async {
    when(() => repo.requestMagicLink(any())).thenAnswer((_) async {});
    await pump(tester);
    await tester.ensureVisible(find.byKey(const Key('magic-link')));
    await tester.tap(find.byKey(const Key('magic-link')));
    await tester.pump();
    expect(find.text('Enter your email'), findsOneWidget);
    verifyNever(() => repo.requestMagicLink(any()));

    await fill(tester, email: 'a@b.co');
    await tester.tap(find.byKey(const Key('magic-link')));
    await tester.pump();
    await tester.pump();
    verify(() => repo.requestMagicLink('a@b.co')).called(1);
    expect(find.text('Check your inbox for the sign-in link.'), findsOneWidget);
  });
}
