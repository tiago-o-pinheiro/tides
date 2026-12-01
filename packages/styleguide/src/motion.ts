import { Easing } from 'react-native-reanimated'
import { delay, duration, easingCurve, pressScale, recede, stagger } from './motion-values'
import type { ThemeScheme } from './palette'

export {
  delay,
  duration,
  easingCurve,
  voiceMotion,
  pressScale,
  recede,
  revealTranslateY,
  stagger,
} from './motion-values'
export type { DurationToken, EasingCurveToken } from './motion-values'

export const motion = {
  breath: { duration: 600, easing: 'ease-out' },
  tap: { duration: 120, easing: 'ease-out', scale: 0.97 },
  reveal: { duration: 400, easing: 'ease-out' },
  blur: {
    settings: { ios: 88, android: 96 },
    haze: { ios: 100, android: 110 },
    scrim: { ios: 30, android: 34 },
    modal: { ios: 60, android: 64 },
    sheet: { ios: 40, android: 44 },
  },
} as const

export type MotionToken = keyof typeof motion

export const blur = motion.blur

type BlurIntensities = {
  readonly [Surface in keyof typeof blur]: { readonly ios: number; readonly android: number }
}

export const blurBy: Readonly<Record<ThemeScheme, BlurIntensities>> = {
  dark: blur,
  light: {
    ...blur,
    modal: { ios: 24, android: 30 },
  },
}

export type StaggerToken = keyof typeof stagger

export type DelayToken = keyof typeof delay

export const easing = {
  standard: Easing.bezier(...easingCurve.standard),
  gentle: Easing.bezier(...easingCurve.gentle),
  exit: Easing.bezier(...easingCurve.exit),
  easeInOut: Easing.bezier(...easingCurve.easeInOut),
  silk: Easing.bezier(...easingCurve.silk),
  glide: Easing.bezier(...easingCurve.glide),
  /**
   * An ease-in-out, deliberately: the wait sweep is an ambient loop, not an
   * entrance, and the locked motion audit sanctions sin-shaped breaths for
   * ambient cycles. It never overshoots.
   */
  sweep: Easing.bezier(...easingCurve.sweep),
} as const

export type EasingToken = keyof typeof easing

export type PressScaleToken = keyof typeof pressScale

export const glow = { modalRest: 0.35 } as const

export type GlowToken = keyof typeof glow

export const wordsUnfold = { actionFadeEnd: 0.33 } as const

export type WordsUnfoldToken = keyof typeof wordsUnfold

export type RecedeToken = keyof typeof recede
