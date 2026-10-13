import 'package:kit_ui/kit_ui.dart';

/// Currencies offered in the create sheet, with their minor-unit exponent.
const Map<String, int> currencyExponents = {
  'USD': 2,
  'EUR': 2,
  'GBP': 2,
  'JPY': 0,
};

int exponentFor(String currency) =>
    currencyExponents[currency] ?? defaultMinorUnits;

/// API `{minor: "12345", currency: "USD"}` -> kit [Money] `123.45 USD`.
/// String arithmetic only: minor units can exceed what a double holds exactly.
Money moneyFromMinor(String minor, String currency) {
  final exponent = exponentFor(currency);
  final negative = minor.startsWith('-');
  var digits = negative ? minor.substring(1) : minor;
  digits = digits.padLeft(exponent + 1, '0');
  final whole = digits.substring(0, digits.length - exponent);
  final fraction = digits.substring(digits.length - exponent);
  final amount =
      '${negative ? '-' : ''}$whole${exponent > 0 ? '.$fraction' : ''}';
  return Money(amount: amount, currency: currency, minorUnits: exponent);
}

/// ASCII decimal string from [AmountField] ("123.4") -> API minor units
/// ("12340"). Returns null for empty/zero/unparseable input.
String? minorFromAmount(String amount, String currency) {
  final exponent = exponentFor(currency);
  if (!RegExp(r'^\d+(\.\d*)?$').hasMatch(amount)) return null;
  final parts = amount.split('.');
  final fraction = (parts.length > 1 ? parts[1] : '').padRight(exponent, '0');
  if (fraction.length > exponent) return null;
  final minor = '${parts[0]}$fraction'.replaceFirst(RegExp(r'^0+(?=\d)'), '');
  if (minor.length > 18 || RegExp(r'^0+$').hasMatch(minor)) return null;
  return minor;
}
