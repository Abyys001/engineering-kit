import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

void main() {
  test('every preset builds light and dark themes with its own colours and shape', () {
    for (final preset in XfamPresets.all) {
      for (final brightness in Brightness.values) {
        final theme = buildXfamTheme(brightness: brightness, locale: const Locale('en'), preset: preset);
        expect(theme.colorScheme.primary, preset.colorsFor(brightness).brand, reason: preset.id);
        expect(theme.extension<XfamColors>(), preset.colorsFor(brightness), reason: preset.id);
        final minHeight = theme.filledButtonTheme.style!.minimumSize!.resolve({})!.height;
        expect(minHeight, preset.touchTarget, reason: preset.id);
      }
    }
  });

  test('Latin text uses the preset typeface; Persian keeps Vazirmatn', () {
    final latin = buildXfamTheme(brightness: Brightness.light, locale: const Locale('en'), preset: XfamPresets.customerPortal);
    expect(latin.textTheme.bodyMedium!.fontFamily, 'DM Sans');
    final fa = buildXfamTheme(brightness: Brightness.light, locale: const Locale('fa'), preset: XfamPresets.customerPortal);
    expect(fa.textTheme.bodyMedium!.fontFamily, XfamFonts.sansFa);
  });

  test('kiosk preset has 64px targets, admin console is compact', () {
    expect(XfamPresets.kioskPos.touchTarget, 64);
    expect(XfamPresets.adminConsole.touchTarget, lessThan(XfamSize.touchTarget));
  });
}
