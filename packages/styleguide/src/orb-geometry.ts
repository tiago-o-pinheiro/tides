import { duration } from './motion-values'

type OffsetOpacityStop = readonly [offsetPercent: number, opacity: number]

const shadeStops: readonly OffsetOpacityStop[] = [
  [0, 0],
  [35, 0.05],
  [65, 0.22],
  [100, 0.55],
]

const darkGlowStops: readonly OffsetOpacityStop[] = [
  [0, 0.55],
  [22, 0.4],
  [50, 0.12],
  [100, 0],
]

const lightGlowStops: readonly OffsetOpacityStop[] = [
  [0, 0.4],
  [22, 0.32],
  [50, 0.12],
  [100, 0],
]

const glowOpacity = { min: 0.55, max: 0.85 } as const

export const orbGeometry = {
  glowSizeMultiplier: 2,
  discInset: 0.14,
  shade: {
    centreX: 0.38,
    centreY: 0.35,
    radius: 0.78,
    stops: shadeStops,
  },
  highlight: {
    top: 0.14,
    left: 0.22,
    width: 0.32,
    height: 0.22,
    peakOpacity: 0.26,
    fadeOffsetPercent: 70,
  },
  glow: {
    darkStops: darkGlowStops,
    lightStops: lightGlowStops,
  },
  breath: {
    halfCycleMs: duration.breath,
    cycleMs: duration.breath * 2,
    discScale: 0.02,
    glowOpacity,
    glowOpacitySleeping: { min: 0.4, max: 0.6 },
    glowOpacityStatic: (glowOpacity.min + glowOpacity.max) / 2,
    stillProgress: 0.5,
    easingCurve: [0.37, 0, 0.63, 1],
  },
} as const

export type OrbGeometry = typeof orbGeometry
