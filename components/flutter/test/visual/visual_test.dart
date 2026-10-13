import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kit_ui/kit_ui.dart';

// Four distinct, valid 1x1 PNGs (red, green, blue, yellow).
const _pngs = [
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==',
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNg+M/wHwAEAQH/cetH5QAAAABJRU5ErkJggg==',
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYPj/HwADAgH/5ncLrgAAAABJRU5ErkJggg==',
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4/5/hPwAH/QL+ppTFtAAAAABJRU5ErkJggg==',
];

ImageProvider _img([int i = 0]) => MemoryImage(base64Decode(_pngs[i % _pngs.length]));

Widget _host(Widget child, {bool reduceMotion = false}) => MaterialApp(
      home: MediaQuery(
        data: MediaQueryData(disableAnimations: reduceMotion),
        child: Scaffold(body: Center(child: child)),
      ),
    );

void main() {
  testWidgets('Icon3D is decorative unless labelled', (tester) async {
    final handle = tester.ensureSemantics();
    await tester.pumpWidget(_host(Icon3D(image: _img())));
    expect(find.bySemanticsLabel('Rocket'), findsNothing);

    await tester.pumpWidget(_host(Icon3D(image: _img(), semanticLabel: 'Rocket')));
    expect(find.bySemanticsLabel('Rocket'), findsOneWidget);
    handle.dispose();
  });

  testWidgets('Icon3D has no tilt machinery under reduced motion', (tester) async {
    await tester.pumpWidget(_host(Icon3D(image: _img()), reduceMotion: true));
    expect(find.byType(MouseRegion).evaluate().where((e) => e.widget is MouseRegion && (e.widget as MouseRegion).onHover != null), isEmpty);
  });

  testWidgets('HeroArtwork floats, and stays put under reduced motion', (tester) async {
    await tester.pumpWidget(_host(HeroArtwork(image: _img())));
    await tester.pump(const Duration(seconds: 1));
    final moving = tester.widget<Transform>(find.descendant(of: find.byType(HeroArtwork), matching: find.byType(Transform)));
    expect(moving.transform.getTranslation().y, isNot(0));

    await tester.pumpWidget(_host(HeroArtwork(image: _img()), reduceMotion: true));
    await tester.pump(const Duration(seconds: 1));
    final still = tester.widget<Transform>(find.descendant(of: find.byType(HeroArtwork), matching: find.byType(Transform)));
    expect(still.transform.getTranslation().y, 0);
  });

  testWidgets('AnimatedIllustration advances frames and holds the still frame under reduced motion', (tester) async {
    final frames = [for (var i = 0; i < 4; i++) _img(i)];
    ImageProvider shown() => tester.widget<Image>(find.descendant(of: find.byType(AnimatedIllustration), matching: find.byType(Image))).image;

    await tester.runAsync(() => tester.pumpWidget(_host(AnimatedIllustration(frames: frames, fps: 4))));
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 50)));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 600));
    expect(shown(), isNot(frames[0]));

    await tester.runAsync(() => tester.pumpWidget(_host(AnimatedIllustration(frames: frames, stillFrame: 2), reduceMotion: true)));
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 50)));
    await tester.pump(const Duration(seconds: 2));
    expect(shown(), frames[2]);
  });
}
