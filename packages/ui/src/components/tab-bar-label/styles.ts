import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { byScheme } from '../theme-provider'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    ...typography.tabLabelActive,
    color: colors.text.primary,
    textAlign: 'center',
  },
  resting: {
    ...typography.tabLabel,
    color: colors.text.secondary,
    textAlign: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
  },
}))
