import { StyleSheet } from 'react-native'
import { opacity, sizes, spacing, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors, scheme) => {
  const isLightTheme = scheme === 'light'
  return StyleSheet.create({
    root: {
      alignSelf: 'stretch',
    },
    content: {
      alignItems: 'center',
    },
    rule: {
      width: sizes.arrival.ruleWidth,
      height: sizes.arrival.ruleHeight,
      backgroundColor: colors.sage.ink,
      marginBottom: spacing[4],
    },
    title: {
      ...typography.title3,
      color: alpha(colors.text.primary, opacity.arrival.title),
      textAlign: 'center',
    },
    body: {
      width: '100%',
      maxWidth: sizes.text.contentMeasure,
      alignSelf: 'center',
      marginTop: spacing[3],
    },
    bodyText: {
      ...typography.voiceSmall,
      color: alpha(colors.text.primary, isLightTheme ? opacity.arrival.bodyLight : opacity.arrival.body),
      textAlign: 'center',
    },
    ghost: {
      opacity: 0,
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
    },
    action: {
      alignSelf: 'center',
      marginTop: spacing[2],
    },
  })
})
