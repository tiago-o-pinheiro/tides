import type { ThemeScheme } from './palette'

const darkNatalWheel = {
  radiusFraction: {
    zodiacOuter: 0.96,
    zodiacInner: 0.8,
    coreMini: 0.3,
    coreFull: 0.34,
    signGlyph: 0.88,
    bodyMark: 0.79,
    bodyGlyph: 0.66,
    axisMark: 0.52,
    houseCusp: { inner: 0.16, outer: 0.8 },
  },
  axisHalfLength: 0.8,
  strokeWidth: 1,
  dotRadius: { miniBody: 1.9, bodyMark: 1.6 },
  glyphSize: { sign: 13, body: 15 },
  axisMarkSlot: 24,
  ink: {
    ringMini: 0.16,
    ringInnerMini: 0.14,
    ringCoreMini: 0.1,
    ring: 0.1,
    ringCore: 0.07,
    signBoundaryMini: 0.14,
    signBoundary: 0.1,
    houseCusp: 0.1,
    axisMini: 0.2,
    axis: 0.16,
    body: 0.62,
    bodyMark: 0.34,
    sign: 0.38,
    axisMark: 0.34,
  },
} as const

/** Preserve the original dark drawing while giving the Light chart readable ink. */
const lightNatalWheel = {
  ...darkNatalWheel,
  ink: {
        ringMini: 0.6,
        ringInnerMini: 0.52,
        ringCoreMini: 0.42,
        ring: 0.54,
        ringCore: 0.38,
        signBoundaryMini: 0.54,
        signBoundary: 0.54,
        houseCusp: 0.54,
        axisMini: 0.58,
        axis: 0.55,
        body: 0.82,
        bodyMark: 0.62,
        sign: 0.72,
        axisMark: 0.7,
      },
} as const

export const natalWheel = darkNatalWheel

export const natalWheelBy: Readonly<Record<ThemeScheme, typeof darkNatalWheel | typeof lightNatalWheel>> = {
  dark: darkNatalWheel,
  light: lightNatalWheel,
}

export type NatalWheelToken = keyof typeof natalWheel
