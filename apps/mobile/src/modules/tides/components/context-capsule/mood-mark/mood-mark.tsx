import { useId } from 'react'
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg'
import { opacity, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { moodOrbKeyAt } from '../../../../../common/lib/mood-orb-keys'

type MoodMarkProps = {
  moodColorIdx: number
}

export const MoodMark = ({ moodColorIdx }: MoodMarkProps) => {
  const { colors, isLight } = useTheme()
  const gradientId = `mood-mark-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const tint = colors.orb[moodOrbKeyAt(moodColorIdx) ?? 'neutral']
  const size = sizes.composer.capsule.mark
  const radius = size / 2

  return (
    <Svg
      width={size}
      height={size}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <RadialGradient id={gradientId} cx="36%" cy="32%" r="70%">
          <Stop offset="0%" stopColor={colors.orb.star} stopOpacity={opacity.moodMarkHighlight} />
          <Stop offset="100%" stopColor={colors.orb.star} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={radius} cy={radius} r={radius} fill={isLight ? tint.mapCore : tint.core} />
      <Circle cx={radius} cy={radius} r={radius} fill={`url(#${gradientId})`} />
    </Svg>
  )
}
