#!/usr/bin/env bash
# Regenerates lib/api/generated from the backend OpenAPI contract.
# No JVM needed: swagger_parser (pure Dart) -> retrofit + json_serializable -> build_runner.
#   tool/gen_api.sh [path/to/openapi.json]
set -euo pipefail
cd "$(dirname "$0")/.."

dart run tool/prepare_spec.dart "$@"
rm -rf lib/api/generated
dart run swagger_parser
dart run build_runner build
dart format lib/api/generated >/dev/null
