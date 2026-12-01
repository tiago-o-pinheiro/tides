import { StyleSheet } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'
import { WAVE_H } from './hooks/use-wave-morph'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  outer: {
    paddingHorizontal: spacing[6],
  },
  group: {
    position: 'relative',
    width: '100%',
    maxWidth: sizes.intensity.maxWidth,
    alignSelf: 'center',
  },
  wave: {
    width: '100%',
    maxWidth: sizes.intensity.maxWidth,
    height: WAVE_H,
  },
  words: {
    position: 'relative',
    width: '100%',
    maxWidth: sizes.intensity.maxWidth,
    alignSelf: 'center',
    height: sizes.touchTarget.min,
    marginTop: spacing[2],
  },
  wordBox: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordResting: {
    ...typography.intensityLabel,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  wordChosen: {
    ...typography.journeyMoodWord,
    color: colors.text.primary,
    textAlign: 'center',
  },
  radio: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
}))
