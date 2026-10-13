import 'package:flutter/foundation.dart';
import 'package:kit_ui/kit_ui.dart';

@immutable
class Project {
  const Project({
    required this.id,
    required this.name,
    required this.description,
    required this.budget,
    required this.createdAt,
  });

  final String id;
  final String name;
  final String? description;
  final Money budget;
  final DateTime? createdAt;
}

@immutable
class KeysetPage<T> {
  const KeysetPage({required this.items, required this.nextCursor});

  final List<T> items;
  final String? nextCursor;
}
