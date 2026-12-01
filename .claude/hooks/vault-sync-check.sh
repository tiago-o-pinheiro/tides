#!/usr/bin/env bash
# Stop hook — keep docs/vault (the Obsidian knowledge vault) in sync.
#
# Fires once per *substantial committed change*: when knowledge-surface files
# changed in committed history since the last recorded sync, the change is
# bigger than THRESHOLD lines, and docs/vault was not touched in that range,
# it asks Claude to refresh the relevant notes. The sync marker is advanced
# before nudging, so it reminds exactly once and can never loop.
#
# Acknowledge / reset manually any time:  echo "$(git rev-parse HEAD)" > docs/vault/.last-sync
set -uo pipefail

THRESHOLD=50
SURFACE="apps packages CLAUDE.md AGENTS.md .claude/context .claude/agents .claude/design .claude/legal .claude/launch"

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
[ -n "${ROOT:-}" ] || exit 0
cd "$ROOT" 2>/dev/null || exit 0
[ -d docs/vault ] || exit 0

HEAD="$(git rev-parse HEAD 2>/dev/null)" || exit 0
MARKER="docs/vault/.last-sync"
LAST="$(tr -d '[:space:]' < "$MARKER" 2>/dev/null)"

[ "$HEAD" = "${LAST:-}" ] && exit 0

BASE="${LAST:-}"
if [ -z "$BASE" ] || ! git cat-file -e "${BASE}^{commit}" 2>/dev/null; then
  BASE="$(git rev-parse "HEAD~1" 2>/dev/null || echo "$HEAD")"
fi
[ "$BASE" = "$HEAD" ] && exit 0

CHANGED_LINES="$(git diff --numstat "$BASE" "$HEAD" -- $SURFACE 2>/dev/null | awk '{a+=$1; d+=$2} END {print a+d+0}')"
if [ "${CHANGED_LINES:-0}" -lt "$THRESHOLD" ]; then
  echo "$HEAD" > "$MARKER"
  exit 0
fi

if [ -n "$(git diff --name-only "$BASE" "$HEAD" -- docs/vault 2>/dev/null)" ]; then
  echo "$HEAD" > "$MARKER"
  exit 0
fi

FILES="$(git diff --name-only "$BASE" "$HEAD" -- $SURFACE 2>/dev/null | head -12 | tr '\n' ' ')"
REASON="docs/vault (Obsidian) may be stale: ~${CHANGED_LINES} lines across knowledge-surface files changed in commits ${BASE:0:7}..${HEAD:0:7}, but no docs/vault note was updated. Changed: ${FILES}. Review whether the relevant vault notes (Product / Design / Architecture / Astrology / Ops & Launch / Team) need updating and edit docs/vault accordingly. If this change does not affect documented knowledge, no edit is needed. This reminder fires once per substantial commit."
REASON_SAFE="$(printf '%s' "$REASON" | tr -d '"\\' | tr '\n\t\r' '   ')"

echo "$HEAD" > "$MARKER"
printf '{"decision":"block","reason":"%s"}\n' "$REASON_SAFE"
exit 0
