import 'package:flutter/widgets.dart';

/// Frames of a kit-original pre-rendered turntable (`assets/3d/NAME/frame-NN-256.webp`).
List<AssetImage> turntableFrames(String name, {int count = 24}) => [
  for (var i = 0; i < count; i++)
    AssetImage(
      'assets/3d/$name/frame-${i.toString().padLeft(2, '0')}-256.webp',
    ),
];

const welcomeSequence = 'laptop';
const emptySequence = 'plant-potted-b';
