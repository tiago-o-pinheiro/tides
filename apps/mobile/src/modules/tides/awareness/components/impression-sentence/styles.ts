import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  pencil: {
    ...typography.reading,
    color: colors.text.measure,
  },
  ink: {
    ...typography.reading,
    color: colors.text.primary,
  },
  moodInPencil: {
    fontFamily: typography.voice.fontFamily,
  },
  moodInInk: {
    fontFamily: typography.voice.fontFamily,
  },
}))
