import { StyleSheet } from 'react-native'
import { elevationBy, radius, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '../../theme'

export const stylesFor = byScheme((_, scheme) =>
  StyleSheet.create({
    pill: {
      height: sizes.touchTarget.min,
      maxWidth: sizes.chrome.pillMaxWidth,
      flexShrink: 1,
      alignSelf: 'flex-start',
      borderRadius: radius.full,
      borderTopWidth: 1,
    },
    lifted: {
      ...elevationBy[scheme].card,
    },
    hit: {
      height: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: spacing[3],
      paddingEnd: spacing[4],
    },
    glyphSlot: {
      width: sizes.chrome.glyph,
      height: sizes.chrome.glyph,
      marginEnd: spacing[1],
    },
    label: {
      ...typography.action,
      flexShrink: 1,
    },
  }),
)
