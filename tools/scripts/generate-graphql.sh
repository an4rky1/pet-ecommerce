#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

GQL_DIR="$PROJECT_ROOT/libs/contracts/gql"
OUTPUT_DIR="$PROJECT_ROOT/libs/contracts/src/generated/graphql"
CODEGEN_CONFIG="$PROJECT_ROOT/libs/contracts/codegen.yml"

echo "🔧 Generating GraphQL types from schemas..."

if [ ! -d "$GQL_DIR" ] || [ -z "$(ls -A "$GQL_DIR"/*.graphql 2>/dev/null)" ]; then
	echo "⚠️  No .graphql files found in $GQL_DIR"
	exit 0
fi

mkdir -p "$OUTPUT_DIR"

if [ ! -f "$CODEGEN_CONFIG" ]; then
	echo "❌ codegen.yml not found in libs/contracts/"
	echo "   Run setup first or create the config manually"
	exit 1
fi

cd "$PROJECT_ROOT"

if ! pnpm exec graphql-codegen --config "$CODEGEN_CONFIG"; then
	echo "❌ GraphQL codegen failed"
	exit 1
fi

echo "✅ GraphQL types generated in $OUTPUT_DIR"
