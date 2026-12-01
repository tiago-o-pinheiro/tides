export const affectMap = {
  box: 288,
  fieldRadius: 110,
  viewRadius: 118,
  bleedCeiling: 138,

  recentEntries: 30,
  trailEntries: 10,
  traceNodeCap: 180,
  confidenceEntries: 90,
  minEntriesForField: 5,
  markVariantMax: 88,

  intensity: { radiusFloorRatio: 0.22, radiusStepRatio: 0.165 },
  jitter: { thetaSpanDeg: 28, radiusSpanRatio: 0.02 },

  haze: {
    radiusFloor: 30,
    radiusSpan: 78,
    alphaFloor: 0.12,
    alphaSpan: 0.16,
    midStop: 0.42,
    midAlphaRatio: 0.45,
    // effective entries added to `total` per ANSWERED item (§10.2).
    // Tiago's tuning number, 2026-08-31: never below 2, never above 3 — above 3
    // the answers dominate a portrait they are only meant to help arrive at.
    creditPerAnswer: 3,
  },
  unplacedHaze: { annulusHalfWidth: 9, peakAlpha: 0.065, cap: 3 },
  trace: { dotRadius: 1, alpha: 0.13, densityBoostCeiling: 1.75 },
  recent: { dotRadiusFloor: 1.6, dotRadiusSpan: 0.8, alphaFloor: 0.34, alphaSpan: 0.4 },
  newest: { dotRadius: 2.6, alpha: 0.82 },
  trail: { strokeWidth: 0.7, alpha: 0.08, minPoints: 3 },
  halo: { radius: 14, peakAlpha: 0.24, staticAlpha: 0.14 },
  // 0.16 composites to rgb(50,55,57) on the #0f1519 canvas — a 34-code-value
  // step, against the 11 that 0.05 produced. Contrast ratio compresses near
  // black (1.11 vs 1.52) and hid the fact that the grid was never visible at
  // any entry count; the code-value step is the honest measure here. Held
  // below colors.crumbSeparator (0.22, the app's must-be-seen hairline) and
  // 2.1x below the faintest recent dot, so the grid stays a graticule.
  rings: { alpha: 0.16, strokeWidth: 0.7 },

  blend: { weightFloor: 0.35, weightSpan: 0.65, weightExponent: 2 },
  isolation: { dimmedOpacity: 0.12 },
  ladder: { dotRadius: 3.2, maxFontSizeMultiplier: 2 },
} as const

export type AffectMapToken = keyof typeof affectMap
