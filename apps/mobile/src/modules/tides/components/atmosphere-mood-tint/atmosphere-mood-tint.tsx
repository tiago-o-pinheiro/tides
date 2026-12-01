import { StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { MOOD_WORD_COLOR_IDX } from '../../tides.layout'
import { useMoodSelection } from '../../state/mood-selection-context'
import { alpha } from '@tides/utils'
import { useTheme } from '@tides/ui/theme'

const MOOD_KEYS = ['tide', 'low', 'neutral', 'good', 'great'] as const

type AtmosphereMoodTintProps = {
  suppressed: boolean
}

export const AtmosphereMoodTint = ({ suppressed }: AtmosphereMoodTintProps) => {
  const { colors, isLight } = useTheme()
  const { mood } = useMoodSelection()

  if (suppressed || mood === null) return null

  const colorIdx = MOOD_WORD_COLOR_IDX[mood]
  if (colorIdx === undefined) return null

  const moodColor = colors.mood[MOOD_KEYS[colorIdx]]

  return (
    <LinearGradient
      colors={[isLight ? alpha(moodColor, 0) : 'transparent', moodColor]}
      locations={[0.55, 1]}
      style={[StyleSheet.absoluteFill, styles.overlay]}
      pointerEvents="none"
    />
  )
}

const styles = StyleSheet.create({
  overlay: {
    opacity: 0.35,
  },
})
