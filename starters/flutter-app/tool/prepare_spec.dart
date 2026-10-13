// Merges tool/openapi_overlay.json into the backend's openapi.json and writes
// tool/.build/openapi.json (the input swagger_parser reads).
//
//   dart run tool/prepare_spec.dart [path/to/openapi.json]
import 'dart:convert';
import 'dart:io';

const _defaultSpec = '../backend-api/openapi.json';

void main(List<String> args) {
  final specPath = args.isNotEmpty ? args.first : _defaultSpec;
  final spec = _readJson(specPath);
  final overlay = _readJson('tool/openapi_overlay.json');

  final components = spec.putIfAbsent(
    'components',
    () => <String, dynamic>{},
  ) as Map<String, dynamic>;
  final schemas = components.putIfAbsent(
    'schemas',
    () => <String, dynamic>{},
  ) as Map<String, dynamic>;
  schemas.addAll((overlay['schemas'] as Map).cast<String, dynamic>());

  Map<String, dynamic> content(Object schema) => {
    'application/json': {'schema': schema},
  };
  Object ref(Object target) => target is Map
      ? {
          'type': 'array',
          'items': {r'$ref': '#/components/schemas/${target['array']}'},
        }
      : {r'$ref': '#/components/schemas/$target'};

  final operations = (overlay['operations'] as Map)
      .cast<String, Map<String, dynamic>>();
  final seen = <String>{};
  for (final item in (spec['paths'] as Map<String, dynamic>).values) {
    for (final op
        in (item as Map<String, dynamic>).values
            .whereType<Map<String, dynamic>>()) {
      final patch = operations[op['operationId']];
      if (patch == null) continue;
      seen.add(op['operationId'] as String);
      for (final entry in patch.entries) {
        if (entry.key == 'request') {
          (op['requestBody'] as Map<String, dynamic>)['content'] = content(
            ref(entry.value as Object),
          );
        } else {
          final response =
              (op['responses'] as Map<String, dynamic>)[entry.key]
                  as Map<String, dynamic>;
          response['content'] = content(ref(entry.value as Object));
        }
      }
    }
  }
  final unknown = operations.keys.toSet().difference(seen);
  if (unknown.isNotEmpty) {
    stderr.writeln(
      'overlay references unknown operationIds: ${unknown.join(', ')}',
    );
    exit(1);
  }

  File('tool/.build/openapi.json')
    ..createSync(recursive: true)
    ..writeAsStringSync(const JsonEncoder.withIndent('  ').convert(spec));
  stdout.writeln(
    'wrote tool/.build/openapi.json (${seen.length} operations patched)',
  );
}

Map<String, dynamic> _readJson(String path) =>
    jsonDecode(File(path).readAsStringSync()) as Map<String, dynamic>;
