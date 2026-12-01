// Mirrored value-for-value by WidgetTokens.swift — change both together, with one deliberate
// exception: the `sky`, `moonHalo`, `moonSoft`, `moonVeil`, `whisper` and `today` groups are
// Android-only. The first five belong to the redesigned sky widget, `today` to the Today widget,
// which has no iOS target at all. The iOS target still runs its own, un-redesigned renderer off
// `moon`, `largeMoonCentre`, `largeMoonDim`, `gutter`, `gap`, `noteInk`, `lines`, `type` and its
// own `WidgetTokens.MoodGlow`, which has no counterpart here any more — the redesigned glyph
// carries the mood as a tint of `moonHalo` rather than as a second, larger glow. `moonSize` is
// split down the middle: `small`, `medium`, `large` and `dynamicTypeSmall` are iOS-only, while
// `textlessSmall` and `textlessMedium` are read by the shipping Android sky widget.
export const widget = {
  inset: { small: 16, medium: 20, large: 24 },
  moonSize: {
    small: 34,
    medium: 44,
    large: 260,
    dynamicTypeSmall: 28,
    textlessSmall: 56,
    textlessMedium: 68,
  },
  largeMoonCentre: { xFromRight: 90, yFromTop: 80 },
  largeMoonDim: { discOpacity: 0.5, unlitFill: 0.04 },
  moon: { unlitFill: 0.05, rimOpacity: 0.28 },
  gutter: { mediumColumns: 20 },
  gap: { utilityToNote: 8, largeUtilityToNote: 10 },
  noteInk: { small: 0.9, medium: 0.9, large: 0.92 },
  lines: {
    small: 3,
    medium: 2,
    large: 3,
    androidHeadroom: { small: 4, medium: 3, large: 4 },
  },
  fontScaleCeiling: 1.3,
  minimumScaleFactor: 0.88,
  type: {
    note: {
      small: { fontSize: 14, lineHeight: 19 },
      medium: { fontSize: 17, lineHeight: 24 },
      large: { fontSize: 21, lineHeight: 30 },
    },
    utility: { fontSize: 11, lineHeight: 14, tracking: 1.98 },
  },
  // Flat plate — replaces the old atmosphere gradient on both widgets.
  // `fillOpacity` pairs with colors.background.base (#0f1519); the plate is
  // never allowed under `fillOpacityFloor` — below it the wallpaper reads
  // through and the widget stops being an object.
  surface: { fillOpacity: 0.9, fillOpacityFloor: 0.85 },
  // RemoteViews style props take a literal dp number, not a `@android:dimen`
  // reference — Android 12+ clips every widget to the system radius on its
  // own regardless of this value; this is the pre-12 fallback only.
  cornerRadiusFallbackDp: 20,
  // `@android:dimen/system_app_widget_background_radius`, the corner API 31+
  // clips a widget to. Read only by the picker-preview generator, which is a
  // static raster and so has to bake in the corner the running system would
  // otherwise draw for itself. Neither runtime mirror reads it.
  previewCornerRadiusDp: 28,
  sky: {
    padding: 16,
    rowGap: 16,
    columnGap: 8,
    compactGutter: 10,
    glyphSize: { small: 38, medium: 60, large: 66 },
    unlitFill: 0.055,
    rim: { opacity: 0.07, strokeWidth: 0.6 },
  },
  // One halo, two tints. The cream is the moon's own light; the mood is a warmth laid inside it
  // on days the user checked in. Both ride the same geometry, so neither can outrun the plate.
  moonHalo: {
    // How far the halo reaches past the limb, in plate insets. One inset — the limb sits on the
    // padding line by construction, so the halo fills exactly the gutter the composition already
    // reserves and reaches zero on the plate's own edge. A halo may end at the edge of its world;
    // it may not end in the middle of it.
    reachOfInset: 1,
    // σ as a share of that reach past the limb, so the decay table's last sample — 2σ — lands on
    // the plate edge.
    blurRatio: 0.5,
    // Held flat from the disc centre out to the limb: the ramp begins where the halo becomes
    // visible, not where it is hidden behind an opaque disc.
    limbAlpha: 0.16,
    // The mood tint's share of the palette glow's own alpha, centre → limb.
    moodCoreAlphaMul: 1,
    moodLimbAlphaMul: 0.5,
    // 2·Q(z), the standard-normal survival function — the table `today.outerGlow.decay` already
    // ships, re-anchored on the limb so the declared profile is the visible one.
    decay: [
      { sigmasFromLimb: 0, alphaOfLimb: 1 },
      { sigmasFromLimb: 0.25, alphaOfLimb: 0.803 },
      { sigmasFromLimb: 0.5, alphaOfLimb: 0.617 },
      { sigmasFromLimb: 0.75, alphaOfLimb: 0.453 },
      { sigmasFromLimb: 1, alphaOfLimb: 0.317 },
      { sigmasFromLimb: 1.25, alphaOfLimb: 0.211 },
      { sigmasFromLimb: 1.5, alphaOfLimb: 0.134 },
      { sigmasFromLimb: 1.75, alphaOfLimb: 0.08 },
      { sigmasFromLimb: 2, alphaOfLimb: 0.046 },
    ],
  },
  moonSoft: {
    terminatorBand: 0.14,
    limbBand: 0.1,
    terminatorClamp: 0.5,
    limbClamp: 0.35,
    steps: 12,
    stepAlpha: [0.02, 0.055, 0.089, 0.122, 0.158, 0.199, 0.248, 0.311, 0.397, 0.526, 0.734, 1],
    limbFadeRadiusMul: 1.3,
    limbFadeAlpha: [0, 0.156, 0.5, 0.844, 1, 1],
    litElementRadiusMul: 1.3,
    // objectBoundingBox fractions, exact for the 1.30·r element the lit gradient is painted on.
    // The userSpaceOnUse form is the only construct in the moon spec AndroidSVG 1.4 does not
    // certainly support; these are its published equivalent.
    litGradient: { cxWaxing: 0.6077, cxWaning: 0.3923, cy: 0.4231, r: 0.4769 },
    litStops: [
      [0, 0.97],
      [0.38, 0.92],
      [0.72, 0.8],
      [1, 0.55],
    ],
  },
  moonVeil: {
    anchorMinRadius: 0.18,
    extentMul: 1.55,
    stops: [
      [0, 0.38],
      [0.5, 0.2],
      [0.78, 0.05],
      [1, 0],
    ],
  },
  // `measureFloorDp[n]` is the narrowest measure, in dp, in which every string in
  // the sky-note catalog wraps within n lines at `measureFloorBase`. Advance widths
  // are linear in font size, so any other size scales: `floor * size / base`.
  whisper: {
    measureFloorDp: { 1: 333, 2: 190, 3: 119, 4: 102 },
    measureFloorBase: 15,
    ink: 0.9,
    lineHeightRatio: 1.45,
    minFontSize: 15,
    small: { maxFontSize: 15, maxLines: 3 },
    medium: { maxFontSize: 16, maxLines: 3 },
    large: { maxFontSize: 17, maxLines: 4 },
  },
  today: {
    size: 110,
    padding: 16,
    descriptorGutter: 8,
    orbSize: 52,
    centre: { xPct: 0.5, yPct: 0.43 },
    idleOpacity: 0.38,
    descriptorInk: 0.88,
    descriptorType: { maxFontSize: 21, minFontSize: 15, lineHeight: 26 },
    intensity: { diameterBase: 0.86, diameterRange: 0.24, opacityBase: 0.72, opacityRange: 0.28 },
    halo: { insetPct: 0.34, fadeStopPct: 0.66 },
    core: { cxPct: 0.38, cyPct: 0.34, holdStopPct: 0.18, shadowStopPct: 0.74, shadowOpacity: 0.72 },
    hotspot: { cxPct: 0.66, cyPct: 0.7, fadeStopPct: 0.52 },
    outerGlow: {
      blurRatio: 0.5,
      decay: [
        { sigmasFromOrbEdge: -2, alphaOfHalo: 0 },
        { sigmasFromOrbEdge: 0, alphaOfHalo: 0.5 },
        { sigmasFromOrbEdge: 0.25, alphaOfHalo: 0.401 },
        { sigmasFromOrbEdge: 0.5, alphaOfHalo: 0.309 },
        { sigmasFromOrbEdge: 0.75, alphaOfHalo: 0.227 },
        { sigmasFromOrbEdge: 1, alphaOfHalo: 0.159 },
        { sigmasFromOrbEdge: 1.25, alphaOfHalo: 0.106 },
        { sigmasFromOrbEdge: 1.5, alphaOfHalo: 0.067 },
        { sigmasFromOrbEdge: 1.75, alphaOfHalo: 0.04 },
        { sigmasFromOrbEdge: 2, alphaOfHalo: 0.023 },
      ],
    },
  },
} as const

export type WidgetToken = keyof typeof widget
