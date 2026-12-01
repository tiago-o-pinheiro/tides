import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  Mask,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { alpha } from '@tides/utils'
import type { PhaseName } from '@tides/astro'
import { safeRadialRadius } from '../../lib/safe-radial-radius'
import { useTheme } from '@tides/ui/theme'

type MoonPhaseProps = {
  size?: number
  phase: PhaseName
  illumination: number
  waxing?: boolean
  mirrored?: boolean
  glow?: boolean
  unlitFillOpacity?: number
  rimOpacity?: number
}

const CX = 32
const CY = 32
const R = 22

export const MOON_DISC_RADIUS_RATIO = R / 32

export const MOON_DARK_ILLUMINATION_THRESHOLD = 0.01
export const MOON_FULL_ILLUMINATION_THRESHOLD = 0.99

export type MoonLitPathGeometry = { cx: number; cy: number; r: number }

const DEFAULT_LIT_PATH_GEOMETRY: MoonLitPathGeometry = { cx: CX, cy: CY, r: R }

const clamp01 = (n: number) =>
  Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 1

const isWaxingPhase = (phase: PhaseName): boolean =>
  phase === 'new' ||
  phase === 'waxingCrescent' ||
  phase === 'firstQuarter' ||
  phase === 'waxingGibbous'

export const buildLitPath = (
  illumination: number,
  waxing: boolean,
  geometry: MoonLitPathGeometry = DEFAULT_LIT_PATH_GEOMETRY,
  mirrored = false,
): string => {
  const { cx, cy, r } = geometry
  const k = clamp01(illumination)
  const termRx = Math.abs(1 - 2 * k) * r
  const isCrescent = k < 0.5
  const litOnRight = mirrored ? !waxing : waxing
  const limbSweep = litOnRight ? 1 : 0
  const termSweep = isCrescent ? (litOnRight ? 0 : 1) : litOnRight ? 1 : 0

  return [
    `M ${cx},${cy - r}`,
    `A ${r},${r} 0 0 ${limbSweep} ${cx},${cy + r}`,
    `A ${termRx},${r} 0 0 ${termSweep} ${cx},${cy - r}`,
    'Z',
  ].join(' ')
}

export type MoonLitGlowGeometry = { anchorX: number; anchorY: number; gradR: number }

const MIN_LIT_GLOW_RADIUS = 4

export const buildLitGlowGeometry = (
  illumination: number,
  waxing: boolean,
  geometry: MoonLitPathGeometry = DEFAULT_LIT_PATH_GEOMETRY,
  mirrored = false,
): MoonLitGlowGeometry => {
  const { cx, cy, r } = geometry
  const k = clamp01(illumination)
  const side = (mirrored ? !waxing : waxing) ? 1 : -1

  return {
    anchorX: cx + side * r * (1 - k),
    anchorY: cy,
    gradR: Math.max(r * k, MIN_LIT_GLOW_RADIUS),
  }
}

export const MOON_MIN_LIT_BAND_PT = 1.6

const renderedDiscRadiusFor = (size: number): number => (size * R) / 64

export const isCrescentPhase = (k: number, phase: PhaseName): boolean =>
  phase !== 'new' && k < 0.5

export const opticalIlluminationFor = (k: number, size: number, phase: PhaseName): number => {
  if (!isCrescentPhase(k, phase)) return k
  return Math.max(k, MOON_MIN_LIT_BAND_PT / (2 * renderedDiscRadiusFor(size)))
}

export const MoonPhase = ({
  size: requestedSize = 56,
  phase,
  illumination,
  waxing,
  mirrored = false,
  glow = true,
  unlitFillOpacity = 0.10,
  rimOpacity = 0.16,
}: MoonPhaseProps) => {
  const { colors, isLight: isLightTheme } = useTheme()
  const size = safeRadialRadius(requestedSize)
  const rawId = useId()
  const id = `m${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const k = clamp01(illumination)
  const isWaxing = waxing ?? isWaxingPhase(phase)
  const isDarkOnly = phase === 'new'
  const isFullyLit = k >= MOON_FULL_ILLUMINATION_THRESHOLD
  const lightSide = mirrored ? !isWaxing : isWaxing
  const discHighlightX = isLightTheme ? (lightSide ? 0.65 : 0.35) : (mirrored ? 0.35 : 0.65)
  const kDraw = isLightTheme ? opticalIlluminationFor(k, size, phase) : k
  const litPath =
    !isDarkOnly && !isFullyLit
      ? buildLitPath(kDraw, isWaxing, DEFAULT_LIT_PATH_GEOMETRY, mirrored)
      : null
  const litStopOpacity = isLightTheme ? 1 : 0.85
  const litHighlightOpacity = isLightTheme ? 1 : 0.95
  const showGlow = glow && !isLightTheme
  const unlitFill = isLightTheme ? colors.moon.dark : alpha(colors.text.primary, unlitFillOpacity)

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <RadialGradient
          id={`${id}-disc`}
          gradientUnits="userSpaceOnUse"
          cx={CX - R + 2 * R * discHighlightX}
          cy={CY - R + 2 * R * 0.42}
          r={safeRadialRadius(2 * R * 0.62)}
        >
          <Stop offset="0%" stopColor={colors.moon.discHighlight} stopOpacity={litHighlightOpacity} />
          <Stop offset="55%" stopColor={colors.moon.discMid} stopOpacity={litStopOpacity} />
          <Stop offset="100%" stopColor={colors.moon.discShadow} stopOpacity={litStopOpacity} />
        </RadialGradient>
        <RadialGradient
          id={`${id}-halo`}
          gradientUnits="userSpaceOnUse"
          cx={CX}
          cy={CY}
          r={safeRadialRadius(32)}
        >
          <Stop offset="40%" stopColor={colors.sage.hue} stopOpacity={0} />
          <Stop offset="80%" stopColor={colors.sage.hue} stopOpacity={0.06} />
          <Stop offset="100%" stopColor={colors.sage.hue} stopOpacity={0} />
        </RadialGradient>
        {litPath !== null && (
          <Mask id={`${id}-mask`}>
            <Rect width="64" height="64" fill="black" />
            <Path d={litPath} fill="white" />
          </Mask>
        )}
      </Defs>

      {showGlow && <Circle cx={CX} cy={CY} r={32} fill={`url(#${id}-halo)`} />}

      <Circle
        cx={CX}
        cy={CY}
        r={R}
        fill={unlitFill}
        stroke={isLightTheme ? 'none' : alpha(colors.text.primary, rimOpacity)}
        strokeWidth={isLightTheme ? 0 : 0.5}
      />

      {isFullyLit && (
        <Circle cx={CX} cy={CY} r={R} fill={`url(#${id}-disc)`} />
      )}
      {litPath !== null && (
        <Circle
          cx={CX}
          cy={CY}
          r={R}
          fill={`url(#${id}-disc)`}
          mask={`url(#${id}-mask)`}
        />
      )}
    </Svg>
  )
}
