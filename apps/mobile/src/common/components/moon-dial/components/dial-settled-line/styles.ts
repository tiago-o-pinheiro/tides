import { StyleSheet } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

const WORD_SLOT_MIN_HEIGHT = 56

export const stylesFor = byScheme((colors) => StyleSheet.create({
  slot: {
    minHeight: WORD_SLOT_MIN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  text: {
    ...typography.voice,
    color: colors.text.secondary,
    textAlign: 'center',
    maxWidth: sizes.text.settledLineMeasure,
  },
}))
