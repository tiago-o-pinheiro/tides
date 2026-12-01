import { Fragment } from 'react'
import { Circle, Line } from 'react-native-svg'
import { useTheme } from '@tides/ui/theme'
import {
  CONSTELLATION_VIEWBOX,
  constellationDotRadius,
  constellationFigure,
  type ConstellationKey,
} from '../../../../lib/constellation-figures'

export type ConstellationOrigin = 'top-right' | 'bottom-left'

type ConstellationProps = {
  sign: ConstellationKey | null
  dotAlpha: number
  lineAlpha: number
  origin?: ConstellationOrigin
  ink?: string | undefined
}

const ANCHOR_BY_ORIGIN: Record<ConstellationOrigin, { x: number; y: number }> = {
  'top-right': { x: CONSTELLATION_VIEWBOX, y: 0 },
  'bottom-left': { x: 0, y: CONSTELLATION_VIEWBOX },
}

const PLATEAU_DISTANCE = 26
const FADE_END_DISTANCE = 46
const TAIL_FLOOR = 0.35

const anchorFalloffFrom =
  (origin: ConstellationOrigin) =>
  (x: number, y: number): number => {
    const anchor = ANCHOR_BY_ORIGIN[origin]
    const distance = Math.hypot(x - anchor.x, y - anchor.y)
    if (distance <= PLATEAU_DISTANCE) return 1
    if (distance >= FADE_END_DISTANCE) return TAIL_FLOOR
    const fadeProgress =
      (distance - PLATEAU_DISTANCE) / (FADE_END_DISTANCE - PLATEAU_DISTANCE)
    return 1 - fadeProgress * (1 - TAIL_FLOOR)
  }

export const Constellation = ({
  sign,
  dotAlpha,
  lineAlpha,
  origin = 'top-right',
  ink: inkOverride,
}: ConstellationProps) => {
  const { colors } = useTheme()
  const ink = inkOverride ?? colors.text.primary
  const { pts, lines } = constellationFigure(sign)
  const anchorFalloff = anchorFalloffFrom(origin)

  return (
    <Fragment>
      {lines.map(([a, b], i) => {
        const from = pts[a]
        const to = pts[b]
        if (from === undefined || to === undefined) return null
        const midFactor = anchorFalloff((from[0] + to[0]) / 2, (from[1] + to[1]) / 2)
        return (
          <Line
            key={`l${i}`}
            x1={from[0]}
            y1={from[1]}
            x2={to[0]}
            y2={to[1]}
            stroke={ink}
            strokeWidth={0.5}
            opacity={lineAlpha * midFactor}
          />
        )
      })}
      {pts.map(([x, y], i) => (
        <Circle
          key={`d${i}`}
          cx={x}
          cy={y}
          r={constellationDotRadius(i)}
          fill={ink}
          opacity={(dotAlpha - (i % 3) * 0.04) * anchorFalloff(x, y)}
        />
      ))}
    </Fragment>
  )
}
