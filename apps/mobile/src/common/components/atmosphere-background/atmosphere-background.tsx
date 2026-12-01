import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { alpha } from '@tides/utils'
import { byScheme, useTheme } from '@tides/ui/theme'

type TimeOfDay = 'morning' | 'noon' | 'evening' | 'night'
type MoodIdx = 0 | 1 | 2 | 3 | 4 | null

type AtmosphereBackgroundProps = {
  timeOfDay?: TimeOfDay
  moodIdx?: MoodIdx
  children?: ReactNode
}

const MOOD_KEYS = ['tide', 'low', 'neutral', 'good', 'great'] as const

export const AtmosphereBackground = ({
  timeOfDay = 'evening',
  moodIdx = null,
  children,
}: AtmosphereBackgroundProps) => {
  const { colors, scheme, isLight } = useTheme()
  const styles = stylesFor(scheme)
  const tint = colors.atmosphere[timeOfDay]
  const moodColor =
    moodIdx !== null ? colors.mood[MOOD_KEYS[moodIdx]] : null

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[tint.a, tint.b, colors.background.base]}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
      {moodColor ? (
        <LinearGradient
          colors={[isLight ? alpha(moodColor, 0) : 'transparent', moodColor]}
          locations={[0.55, 1]}
          style={[StyleSheet.absoluteFill, styles.moodOverlay]}
          pointerEvents="none"
        />
      ) : null}
      <View style={styles.children}>{children}</View>
    </View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background.base,
    overflow: 'hidden',
  },
  moodOverlay: {
    opacity: 0.35,
  },
  children: {
    flex: 1,
  },
}))
