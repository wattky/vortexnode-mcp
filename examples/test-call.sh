#!/usr/bin/env bash
set -euo pipefail

QUERY="${1:-logistics}"
URL="https://vortexnode.dev/api/mcp"

echo "tools/list"
curl -sS -X POST "$URL" -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
echo

echo "tools/call search_verified_nodes \"$QUERY\""
BODY=$(printf '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"search_verified_nodes","arguments":{"query":"%s","limit":3}}}' "$QUERY")
curl -sS -X POST "$URL" -H "Content-Type: application/json" -d "$BODY"
echo
