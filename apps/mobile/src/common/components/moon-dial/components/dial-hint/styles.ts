import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const hintOpacityFor = byScheme((_colors, scheme) =>
  scheme === 'light'
    ? { rest: 0.9, emph: 1, emphPeak: 1 }
    : { rest: 0.65, emph: 0.78, emphPeak: 0.92 },
)

export const stylesFor = byScheme((colors, scheme) =>
  StyleSheet.create({
    slot: {
      minHeight: typography.eyebrow.lineHeight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      ...typography.eyebrow,
      color: colors.text.secondary,
      opacity: scheme === 'light' ? 1 : hintOpacityFor(scheme).rest,
      textAlign: 'center',
    },
    absolute: {
      position: 'absolute',
    },
  }),
)
