import { StyleSheet } from 'react-native'
import { typography } from '@tides/styleguide'
import { buttonShell } from '@tides/ui/components/button/shell'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  pill: {
    ...buttonShell,
    overflow: 'hidden',
    backgroundColor: colors.destructive.soft,
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.destructive.emph,
  },
  label: {
    ...typography.action,
    color: colors.destructive.ink,
  },
}))
