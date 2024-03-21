#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Generating all contract types..."
echo ""

echo "=== Proto Generation ==="
bash "$SCRIPT_DIR/generate-proto.sh"
echo ""

echo "=== GraphQL Generation ==="
bash "$SCRIPT_DIR/generate-graphql.sh"
echo ""

echo "✨ All types generated successfully!"
