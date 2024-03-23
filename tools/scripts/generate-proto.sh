#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

PROTO_DIR="$PROJECT_ROOT/libs/contracts/src/domains"
OUTPUT_DIR="$PROJECT_ROOT/libs/contracts/src/generated/grpc"

echo "🔧 Generating gRPC types from proto files..."

mkdir -p "$OUTPUT_DIR"

PROTO_FILES=($(find "$PROTO_DIR" -name "*.proto"))
if [ ${#PROTO_FILES[@]} -eq 0 ]; then
	echo "⚠️  No .proto files found in $PROTO_DIR"
	exit 0
fi

for proto_file in "${PROTO_FILES[@]}"; do
	domain=$(basename "$(dirname "$(dirname "$proto_file")")")
	echo "  Processing: $domain/$(basename "$proto_file")"

	proto_dir=$(dirname "$proto_file")
	proto_name=$(basename "$proto_file")

	protoc \
		--plugin=protoc-gen-ts="$PROJECT_ROOT/node_modules/.bin/protoc-gen-ts_proto" \
		--ts_proto_out="$OUTPUT_DIR" \
		--ts_proto_opt=outputServices=generic-definitions,useOptionals=messages,esModuleInterop=true,forceLong=bigint,outputEncodeMethods=false,outputDecodeMethods=false,outputPartialMethods=false \
		--proto_path="$proto_dir" \
		"$proto_name"
done

# Rename generated files: remove .proto from filename
for f in "$OUTPUT_DIR"/*.proto.ts; do
	[ -f "$f" ] && mv "$f" "${f%.proto.ts}.ts"
done

echo "✅ gRPC types generated in $OUTPUT_DIR"
