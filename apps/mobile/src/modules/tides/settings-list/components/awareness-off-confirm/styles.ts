import { StyleSheet } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'
import { buttonShell } from '@tides/ui/components/button/shell'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenGutter,
    paddingVertical: spacing[4],
    gap: spacing[3],
  },
  headline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  title: {
    ...typography.body,
    flex: 1,
    color: colors.text.primary,
  },
  body: {
    ...typography.body,
    color: colors.text.secondary,
  },
  commit: {
    ...buttonShell,
    backgroundColor: colors.destructive.soft,
    marginTop: spacing[2],
  },
  commitLabel: {
    ...typography.action,
    color: colors.destructive.ink,
  },
  cancel: {
    alignItems: 'center',
  },
}))
