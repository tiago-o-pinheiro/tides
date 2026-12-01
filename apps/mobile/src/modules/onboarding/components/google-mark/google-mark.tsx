import Svg, { Path } from 'react-native-svg'
import { useTheme } from '@tides/ui/theme'


type GoogleMarkProps = {
  size?: number
  color?: string
}

export const GoogleMark = ({
  size = 18,
  color: colorOverride,
}: GoogleMarkProps) => {
  const { colors } = useTheme()
  const color = colorOverride ?? colors.text.primary
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <Path
        d="M14.6 9A5.6 5.6 0 1 1 12.7 4.6"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M9 9 H14.6"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  )
}
