#!/usr/bin/env bash
# capture-screen.sh — record an ADB screen capture and extract frames.
#
# Usage:
#   .claude/scripts/capture-screen.sh [duration_seconds] [fps] [label]
#
#   duration_seconds  default 8   (max 180, hard cap from adb screenrecord)
#   fps               default 4   (frames per second to extract — 4 is plenty
#                                  for UI bug analysis; bump to 10–15 for
#                                  micro-animation frame-by-frame)
#   label             default "capture" (folder name under .claude/captures/<ts>-<label>/)
#
# Output:
#   .claude/captures/<timestamp>-<label>/
#     capture.mp4            — the raw recording pulled from /sdcard
#     frame_001.png .. NNN   — extracted frames at the given fps
#
# Flow (manual handoff):
#   1. Run the script — it prints "RECORDING…" and starts adb screenrecord.
#   2. You drive the phone for the bug (e.g. tab Today → Notice).
#   3. After `duration_seconds`, recording auto-stops and frames are extracted.
#
# This script intentionally exits non-zero if no device is attached or the
# extraction fails, so Claude can detect the failure path explicitly.

set -euo pipefail

DURATION="${1:-8}"
FPS="${2:-4}"
LABEL="${3:-capture}"
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CAPTURES_DIR="${REPO_ROOT}/.claude/captures"
TS="$(date +%Y%m%d-%H%M%S)"
OUT_DIR="${CAPTURES_DIR}/${TS}-${LABEL}"
DEVICE_PATH="/sdcard/claude-capture-${TS}.mp4"

if ! command -v adb >/dev/null 2>&1; then
  echo "✗ adb not found in PATH" >&2
  exit 1
fi
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "✗ ffmpeg not found in PATH (brew install ffmpeg)" >&2
  exit 1
fi
if ! adb devices | awk 'NR>1 && $2=="device"{found=1} END{exit !found}'; then
  echo "✗ no adb device attached" >&2
  exit 1
fi

mkdir -p "${OUT_DIR}"

# Two short buzzes = recording started. One long buzz at the end = stopped.
# Without this the user has no on-device cue that recording is live, because
# adb screenrecord gives no visible indicator.
buzz() { adb shell cmd vibrator_manager vibrate -f oneshot "$1" >/dev/null 2>&1 || \
         adb shell cmd vibrator vibrate "$1" >/dev/null 2>&1 || true; }

echo "▶ RECORDING for ${DURATION}s (drive the phone NOW — two buzzes = start)"
buzz 120 ; sleep 0.18 ; buzz 120

# --bit-rate 4M + --size 720x1280 keep the encoder happy on devices that
# choke at the default 20 Mbps / native resolution. The frame extraction
# downstream doesn't need pixel-perfect anyway — UI shape is what we read.
adb shell screenrecord \
  --time-limit "${DURATION}" \
  --bit-rate 4000000 \
  --size 720x1280 \
  "${DEVICE_PATH}"

buzz 350  # one long buzz = recording stopped

echo "▶ pulling capture.mp4"
adb pull "${DEVICE_PATH}" "${OUT_DIR}/capture.mp4" >/dev/null
adb shell rm "${DEVICE_PATH}" || true

echo "▶ extracting frames at ${FPS}fps"
ffmpeg -loglevel error -y -i "${OUT_DIR}/capture.mp4" \
  -vf "fps=${FPS}" "${OUT_DIR}/frame_%03d.png"

FRAME_COUNT=$(ls "${OUT_DIR}"/frame_*.png 2>/dev/null | wc -l | tr -d ' ')
echo "✓ done — ${FRAME_COUNT} frames in ${OUT_DIR}"
echo "${OUT_DIR}"
