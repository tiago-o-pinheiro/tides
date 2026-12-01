import { View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import {
  natalWheelBy,
  TIDE_LINES,
  TIDE_LINE_DOTS,
  TIDE_LINE_RING,
  TIDE_LINE_VIEWBOX,
  tideLineDotRadius,
  tideLinePenWidth,
} from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { useTheme } from '@tides/ui/theme'

type TideLineMarkProps = {
  size: number
  height?: number
  color?: string
}

export const TideLineMark = ({ size, height = size, color }: TideLineMarkProps) => {
  const { colors, scheme } = useTheme()
  const wheel = natalWheelBy[scheme]
  const ink = (value: number): string => alpha(color ?? colors.text.primary, value)
  const viewBoxHeight = (TIDE_LINE_VIEWBOX * height) / size
  const viewBoxTop = (TIDE_LINE_VIEWBOX - viewBoxHeight) / 2
  const penWidth = tideLinePenWidth(size, wheel.strokeWidth)
  const dotRadius = tideLineDotRadius(size, wheel.dotRadius.miniBody)

  return (
    <View
      style={{ width: size, height }}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width={size}
        height={height}
        viewBox={`0 ${viewBoxTop} ${TIDE_LINE_VIEWBOX} ${viewBoxHeight}`}
        fill="none"
      >
        <Circle
          cx={TIDE_LINE_RING.cx}
          cy={TIDE_LINE_RING.cy}
          r={TIDE_LINE_RING.r}
          fill="none"
          stroke={ink(wheel.ink.ringMini)}
          strokeWidth={penWidth}
        />
        {TIDE_LINES.map((line) => (
          <Path
            key={line.key}
            d={line.d}
            fill="none"
            stroke={ink(wheel.ink[line.ink])}
            strokeWidth={penWidth}
            strokeLinecap="round"
          />
        ))}
        {TIDE_LINE_DOTS.map((dot) => (
          <Circle
            key={`${dot.x}:${dot.y}`}
            cx={dot.x}
            cy={dot.y}
            r={dotRadius}
            fill={ink(wheel.ink.body)}
          />
        ))}
      </Svg>
    </View>
  )
}
