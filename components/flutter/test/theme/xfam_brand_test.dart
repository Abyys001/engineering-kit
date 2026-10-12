import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

/// WCAG contrast ratio via Flutter's own [Color.computeLuminance], kept
/// independent of [XfamBrand]'s internal contrast math so the test isn't
/// tautological.
double _contrast(Color a, Color b) {
  final la = a.computeLuminance();
  final lb = b.computeLuminance();
  final lighter = la > lb ? la : lb;
  final darker = la > lb ? lb : la;
  return (lighter + 0.05) / (darker + 0.05);
}

void main() {
  group('XfamBrand.fromSeed', () {
    test('brandFg has AA contrast (>= 4.5) against brand for light seeds', () {
      final result = XfamBrand.fromSeed(
        const Color(0xFF4338CA),
        Brightness.light,
      );
      expect(
        _contrast(result.brandFg, result.brand),
        greaterThanOrEqualTo(XfamBrand.minContrast),
      );
    });

    test(
      'brandFg has AA contrast (>= 4.5) against brand for a light/bright seed',
      () {
        final result = XfamBrand.fromSeed(
          const Color(0xFFFACC15),
          Brightness.light,
        );
        expect(
          _contrast(result.brandFg, result.brand),
          greaterThanOrEqualTo(XfamBrand.minContrast),
        );
      },
    );

    test('brandFg has AA contrast (>= 4.5) against brand in dark mode', () {
      final result = XfamBrand.fromSeed(
        const Color(0xFF4338CA),
        Brightness.dark,
      );
      expect(
        _contrast(result.brandFg, result.brand),
        greaterThanOrEqualTo(XfamBrand.minContrast),
      );
    });

    test('brandSubtleFg differs from brandSubtle background', () {
      final result = XfamBrand.fromSeed(
        const Color(0xFF16A34A),
        Brightness.light,
      );
      expect(result.brandSubtleFg, isNot(equals(result.brandSubtle)));
    });
  });
}
