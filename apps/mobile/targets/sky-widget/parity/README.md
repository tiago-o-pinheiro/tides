# MoonDisc parity harness

Cross-checks `MoonDisc.litPath` (Swift) against `buildLitPath`
(`apps/mobile/src/common/components/moon-phase/moon-phase.tsx`) for a fixed
grid of `(illumination, waxing)` pairs. This is a real, runnable check per
widget-and-share-card-spec.md §27.3 — not a description of one.

## What it checks

For each case: the enclosed **area** of the lit region (via the shoelace
formula on a flattened polygon) against the analytic ground truth
`illumination * pi * r^2`, cross-checked between the TS and Swift
implementations, and the **side** the lit region sits on (left/right, via the
polygon's centroid x-offset from the disc center) — area alone can't catch a
left/right mirror bug since a mirrored shape has the same area.

## Why the TS side is a copy, not an import

`buildLitPath` cannot be imported directly into a plain script: the
component file's other imports (`react-native-svg`) pull in
`react-native`'s Flow-typed entry point, which no script runner (including
Bun) can parse outside the Metro/RN bundler. `ts-geometry.mjs` is therefore a
byte-for-byte copy of `buildLitPath`'s logic, kept only long enough to
reconstruct the same SVG arc description, plus a standard SVG
elliptical-arc-to-polyline flattener. **If `buildLitPath` ever changes, this
copy must change with it, and this harness re-run** — it does not import the
source, so nothing enforces that automatically.

## Why the Swift side is not a copy

`run-swift.swift` is compiled together with the real `MoonDisc.swift` (not a
reimplementation), so it genuinely exercises the code the widget ships. It
runs as a plain macOS command-line binary — `Path`/`CGPath` geometry is
identical across Apple platforms, so there's no need to target the iOS
simulator for this.

## Running it

Requires `bun` and a Swift toolchain (`swiftc`; ships with Xcode).

```
./run.sh
```

This is what caught a real bug during development: `Path.addArc(clockwise:)`
follows CoreGraphics' mathematical (y-up) sense, not the visual y-down screen
appearance, so the original `clockwise: limbSide > 0` produced the
**complement** of the intended crescent/gibbous region for every phase except
exactly `k = 0.5` (where both regions are equal, so the bug was invisible at
that one point). The fix and the reasoning are documented at the call site in
`MoonDisc.swift`.

## Individual pieces

- `ts-geometry.mjs` — the copied TS logic + SVG arc flattener.
- `run-ts.mjs` — runs the fixed grid, prints JSON (area, ground truth,
  centroid x-offset per case).
- `run-swift.swift` — the equivalent Swift driver. Must be compiled together
  with `../MoonDisc.swift` and a file named exactly `main.swift` (Swift's
  multi-file compile mode only allows top-level statements in a file with
  that literal name) — `run.sh` handles the copy.
- `compare.mjs` — diffs the two JSON outputs within tolerance and checks the
  ground-truth area formula independently on both sides.
