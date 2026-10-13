import 'package:flutter_test/flutter_test.dart';
import 'package:kit_app/api/generated/export.dart' show ProjectsApi;
import 'package:kit_app/core/network/api_interceptor.dart';
import 'package:kit_app/core/network/problem_exception.dart';
import 'package:kit_app/features/projects/data/projects_repository.dart';
import 'package:kit_app/features/shared/money_codec.dart';

import '../support/fake_adapter.dart';

Map<String, Object?> projectJson(
  String id, {
  String minor = '125000',
  String currency = 'USD',
}) => {
  'id': id,
  'name': 'Project $id',
  'description': null,
  'budget': {'minor': minor, 'currency': currency},
  'createdAt': '2026-01-02T03:04:05.000Z',
  'updatedAt': '2026-01-02T03:04:05.000Z',
};

void main() {
  late FakeAdapter adapter;
  late ProjectsRepository repo;

  setUp(() {
    adapter = FakeAdapter((_) => jsonBody({'items': [], 'nextCursor': null}));
    final dio = testDio(adapter)
      ..interceptors.add(ApiInterceptor(origin: 'kitapp://app'));
    repo = ProjectsRepository(ProjectsApi(dio));
  });

  test('list maps items, money and the keyset cursor', () async {
    adapter.handler = (_) => jsonBody({
      'items': [
        projectJson('a'),
        projectJson('b', minor: '5', currency: 'EUR'),
      ],
      'nextCursor': 'cursor-b',
    });
    final page = await repo.list();
    expect(page.items.map((p) => p.id), ['a', 'b']);
    expect(page.items[0].budget.amount, '1250.00');
    expect(page.items[1].budget.amount, '0.05');
    expect(page.nextCursor, 'cursor-b');
    expect(page.items[0].createdAt, DateTime.utc(2026, 1, 2, 3, 4, 5));
  });

  test('list sends before + limit for the next page', () async {
    await repo.list(before: 'cursor-b', limit: 5);
    final q = adapter.requests.single.queryParameters;
    expect(q['before'], 'cursor-b');
    expect(q['limit'], 5);
  });

  test('create posts minor-unit money and the given Idempotency-Key', () async {
    adapter.handler = (_) => jsonBody(projectJson('new'), status: 201);
    final project = await repo.create(
      name: 'Roof',
      minor: '9900',
      currency: 'USD',
      idempotencyKey: 'sheet-key-0001',
    );
    final req = adapter.requests.single;
    expect(req.method, 'POST');
    expect(req.headers['Idempotency-Key'], 'sheet-key-0001');
    expect(req.data, {
      'name': 'Roof',
      'budget': {'minor': '9900', 'currency': 'USD'},
    });
    expect(project.id, 'new');
  });

  test(
    'server validation error surfaces as ProblemException with field errors',
    () async {
      adapter.handler = (_) => problemBody({
        'type': 'about:blank',
        'title': 'Validation failed',
        'status': 400,
        'errors': [
          {'path': 'budget.minor', 'message': 'Invalid'},
        ],
      });
      await expectLater(
        repo.create(
          name: 'x',
          minor: '1',
          currency: 'USD',
          idempotencyKey: 'abcdefgh',
        ),
        throwsA(
          isA<ProblemException>().having(
            (p) => p.fieldError('budget.minor')?.message,
            'field',
            'Invalid',
          ),
        ),
      );
    },
  );

  group('money codec', () {
    test(
      'moneyFromMinor handles padding, zero-decimal currencies and big values',
      () {
        expect(moneyFromMinor('5', 'USD').amount, '0.05');
        expect(moneyFromMinor('100', 'USD').amount, '1.00');
        expect(moneyFromMinor('1500', 'JPY').amount, '1500');
        expect(moneyFromMinor('-250', 'EUR').amount, '-2.50');
        expect(
          moneyFromMinor('999999999999999999', 'USD').amount,
          '9999999999999999.99',
        );
      },
    );

    test(
      'minorFromAmount converts decimal strings exactly and rejects bad input',
      () {
        expect(minorFromAmount('123.4', 'USD'), '12340');
        expect(minorFromAmount('123', 'USD'), '12300');
        expect(minorFromAmount('0.07', 'USD'), '7');
        expect(minorFromAmount('1500', 'JPY'), '1500');
        expect(minorFromAmount('', 'USD'), isNull);
        expect(minorFromAmount('0', 'USD'), isNull);
        expect(minorFromAmount('1.234', 'USD'), isNull);
        expect(minorFromAmount('12.5', 'JPY'), isNull);
      },
    );
  });
}
