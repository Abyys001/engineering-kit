import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

void main() {
  group('Money.format', () {
    const amount = Money(amount: '1234.5', currency: 'USD', minorUnits: 2);

    test('en formats with Latin digits and grouping', () {
      final formatted = amount.format(const Locale('en'));
      expect(formatted, contains('1,234.50'));
    });

    test('fa formats with Persian digits', () {
      final formatted = amount.format(const Locale('fa'));
      expect(formatted, isNot(contains('1')));
      expect(formatted, contains('۱')); // Persian 1
      expect(formatted, contains('۲')); // Persian 2
    });

    test('fa with forceLatinDigits keeps ASCII digits', () {
      final formatted = amount.format(
        const Locale('fa'),
        forceLatinDigits: true,
      );
      expect(formatted, contains('1'));
      expect(formatted, isNot(contains('۱')));
    });

    test('respects minorUnits decimal places', () {
      const threeDecimals = Money(
        amount: '1.5',
        currency: 'KWD',
        minorUnits: 3,
      );
      final formatted = threeDecimals.format(
        const Locale('en'),
        showCurrency: false,
      );
      expect(formatted, '1.500');
    });
  });

  group('localizeDigits', () {
    test('ar locale converts to Arabic-Indic digits', () {
      expect(localizeDigits('0123456789', const Locale('ar')), '٠١٢٣٤٥٦٧٨٩');
    });

    test('en locale leaves ASCII digits untouched', () {
      expect(localizeDigits('0123456789', const Locale('en')), '0123456789');
    });
  });
}
