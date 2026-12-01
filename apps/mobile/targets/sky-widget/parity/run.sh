#!/usr/bin/env bash
set -euo pipefail

# Cross-checks MoonDisc.swift's litPath against buildLitPath
# (apps/mobile/src/common/components/moon-phase/moon-phase.tsx) for a fixed
# grid of (illumination, waxing) pairs: enclosed area (vs. each other, and
# vs. the analytic ground truth k*pi*r^2) and lit-region side (left/right).
# Requires: bun, a Swift toolchain (swiftc). See README.md in this directory.

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "== TS reference =="
bun run "$DIR/run-ts.mjs" > "$WORK/ts.json"
cat "$WORK/ts.json" | head -c 200
echo "..."

echo "== Swift under test =="
cp "$DIR/run-swift.swift" "$WORK/main.swift"
swiftc -O -o "$WORK/parity-swift" "$DIR/../MoonDisc.swift" "$WORK/main.swift"
"$WORK/parity-swift" > "$WORK/swift.json"

echo "== Compare =="
bun run "$DIR/compare.mjs" "$WORK/ts.json" "$WORK/swift.json"
