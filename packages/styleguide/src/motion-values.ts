export const duration = {
  instant: 80,
  fast: 120,
  normal: 180,
  gentle: 220,
  slow: 260,
  unfold: 260,
  background: 320,
  curtain: 320,
  breath: 4500,
  breathSkyDot: 5000,
  breathSkyDotStep: 400,
  expand: 400,
  echoDotCycle: 6000,
  overlayFade: 280,
  breeze: 520,
  stage: 420,
  holdCommit: 1200,
  holdIntent: 200,
  stepperRepeatStart: 220,
  stepperRepeatFloor: 90,
  stepperRepeatRamp: 1200,
  holdingDelay: 700,
  breathDot: 800,
  dailySettle: 900,
  arrivalHalo: 420,
  arrivalHaloDecay: 900,
  settingsToggleBreath: 1400,
  bloomIn: 380,
  bloomOut: 520,
  sweepPass: 2380,
  sweepDwell: 1020,
  waitSlow: 8000,
  waitLong: 25000,
  waitRest: 120000,
  arrivalRule: 520,
  arrivalLine: 620,
  arrivalCue: 520,
  orbYield: 1500,
  tabBar: 220,
  tabLabelInk: 140,
  essayDeclineHold: 6000,
  labelUndoHold: 4000,
  threadUndoHold: 6000,
} as const

export type DurationToken = keyof typeof duration

export const easingCurve = {
  standard: [0.2, 0.9, 0.25, 1],
  gentle: [0.22, 0.61, 0.36, 1],
  exit: [0.4, 0, 1, 1],
  easeInOut: [0.4, 0, 0.2, 1],
  silk: [0.22, 1, 0.36, 1],
  glide: [0.25, 0.46, 0.45, 0.94],
  sweep: [0.45, 0, 0.55, 1],
} as const

export type EasingCurveToken = keyof typeof easingCurve

export const voiceMotion = {
  gate: 0.04,
  gamma: 0.7,
  riseTau: 60,
  fallTau: 220,
  silenceHold: 250,
  settle: 900,
  tint: 220,
  haloMin: 0.22,
  driftBase: 0.12,
  driftPerLevel: 0.45,
  breathCycle: 5000,
  breathBase: 0.1,
  breathDepth: 0.03,
  amplitude: 9,
  lineFrequency: 1.9,
  linePhaseStep: 0.06,
  lineWeights: [0.7, 1, 0.85, 0.55],
  haloPeak: 0.46,
  bodySwell: 0.14,
  haloSwell: 0.18,
  lineSwell: 0.5,
  reducedFloor: 0.25,
  reducedRiseTau: 160,
  reducedFallTau: 600,
  highlightAlpha: 0.16,
  shadeAlpha: 0.35,
  edgeAlpha: 0.18,
  dotsOut: 120,
  dotsIn: 220,
  statusFade: 180,
  fallbackBlendGain: 4,
} as const

export const pressScale = {
  default: 0.97,
  subtle: 0.985,
} as const

export const revealTranslateY = 6

export const recede = {
  opacity: 0.55,
  scale: pressScale.subtle,
} as const

export const stagger = { list: 60 } as const

export const delay = {
  tick: 100,
  beat: 120,
  step: 160,
  block: 200,
  reveal: 240,
  settle: 360,
  ambient: 600,
  arrival: { rule: 0, title: 140, lineBase: 300, lineStep: 90, cue: 760 },
} as const
