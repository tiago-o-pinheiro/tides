import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

const wordShadowColorFor = byScheme((colors, scheme) =>
  scheme === 'light' ? colors.transparent : colors.ink.hairline,
)
const WORD_SHADOW_RADIUS = 26

export const stylesFor = byScheme((colors, scheme) => {
  const WORD_SHADOW_COLOR = wordShadowColorFor(scheme)
  return StyleSheet.create({
    slot: {
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',
      overflow: 'hidden',
    },
    word: {
      ...typography.dialWord,
      color: colors.text.primary,
      textAlign: 'center',
      textShadowColor: WORD_SHADOW_COLOR,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: scheme === 'light' ? 0 : WORD_SHADOW_RADIUS,
    },
  })
})
