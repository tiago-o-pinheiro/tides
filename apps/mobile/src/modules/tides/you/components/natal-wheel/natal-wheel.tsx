import { View } from 'react-native'
import Svg, { Circle, Line } from 'react-native-svg'
import { natalWheelBy } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { houseCuspSpokes } from './lib/house-cusp-spokes'
import { type NatalWheelModel, wheelOrientation } from './lib/wheel-model'
import { SIGN_BOUNDARY_LONGITUDES, wheelPoint } from './lib/wheel-points'
import { styles } from './styles'
import { WheelMarks } from './wheel-marks'
import { useTheme } from '@tides/ui/theme'

type NatalWheelProps = {
  model: NatalWheelModel
  size: number
  variant: 'mini' | 'full'
  accessibilityLabel?: string
}

export const NatalWheel = ({
  model,
  size,
  variant,
  accessibilityLabel,
}: NatalWheelProps) => {
  const { colors, scheme } = useTheme()
  const wheel = natalWheelBy[scheme]
  const ink = (value: number): string => alpha(colors.text.primary, value)
  const isMini = variant === 'mini'
  const frame = { size, orientation: wheelOrientation(model) }
  const centre = size / 2

  const ring = (fraction: number, tone: number) => (
    <Circle
      key={`ring-${fraction}`}
      cx={centre}
      cy={centre}
      r={centre * fraction}
      fill="none"
      stroke={ink(tone)}
      strokeWidth={wheel.strokeWidth}
    />
  )

  const segment = (
    key: string,
    longitude: number,
    from: number,
    to: number,
    tone: number,
  ) => {
    const start = wheelPoint(frame, longitude, from)
    const end = wheelPoint(frame, longitude, to)
    return (
      <Line
        key={key}
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke={ink(tone)}
        strokeWidth={wheel.strokeWidth}
      />
    )
  }

  const axisTone = isMini ? wheel.ink.axisMini : wheel.ink.axis
  const axes = [
    { key: 'asc', longitude: model.ascendant },
    { key: 'mc', longitude: model.midheaven },
  ].flatMap(({ key, longitude }) =>
    longitude === null
      ? []
      : [
          segment(
            `axis-${key}`,
            longitude,
            -wheel.axisHalfLength,
            wheel.axisHalfLength,
            axisTone,
          ),
        ],
  )

  return (
    <View
      style={[styles.host, { width: size, height: size }]}
      accessible={accessibilityLabel !== undefined}
      accessibilityRole={accessibilityLabel !== undefined ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={size} height={size} fill="none">
        {ring(
          wheel.radiusFraction.zodiacOuter,
          isMini ? wheel.ink.ringMini : wheel.ink.ring,
        )}
        {ring(
          wheel.radiusFraction.zodiacInner,
          isMini ? wheel.ink.ringInnerMini : wheel.ink.ring,
        )}
        {ring(
          isMini ? wheel.radiusFraction.coreMini : wheel.radiusFraction.coreFull,
          isMini ? wheel.ink.ringCoreMini : wheel.ink.ringCore,
        )}

        {SIGN_BOUNDARY_LONGITUDES.map((longitude) =>
          segment(
            `boundary-${longitude}`,
            longitude,
            wheel.radiusFraction.zodiacInner,
            wheel.radiusFraction.zodiacOuter,
            isMini ? wheel.ink.signBoundaryMini : wheel.ink.signBoundary,
          ),
        )}

        {isMini
          ? null
          : houseCuspSpokes(model).map(({ house, longitude }) =>
              segment(
                `house-cusp-${house}`,
                longitude,
                wheel.radiusFraction.houseCusp.inner,
                wheel.radiusFraction.houseCusp.outer,
                wheel.ink.houseCusp,
              ),
            )}

        {axes}

        {model.bodies.map((body) => {
          const at = wheelPoint(
            frame,
            body.longitude,
            isMini
              ? wheel.radiusFraction.bodyGlyph
              : wheel.radiusFraction.bodyMark,
          )
          return (
            <Circle
              key={`body-${body.key}`}
              cx={at.x}
              cy={at.y}
              r={isMini ? wheel.dotRadius.miniBody : wheel.dotRadius.bodyMark}
              fill={ink(isMini ? wheel.ink.body : wheel.ink.bodyMark)}
            />
          )
        })}
      </Svg>

      {isMini ? null : <WheelMarks model={model} size={size} />}
    </View>
  )
}
