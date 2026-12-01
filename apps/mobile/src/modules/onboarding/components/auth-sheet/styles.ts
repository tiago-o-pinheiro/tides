import { StyleSheet } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  fill: {
    flex: 1,
  },
  host: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: colors.material.settingsFallbackScrim,
  },
  sheet: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.material.sheetFallback,
    borderTopLeftRadius: sizes.signin.panelRadius,
    borderTopRightRadius: sizes.signin.panelRadius,
  },
  column: {
    flexShrink: 1,
    width: '100%',
    maxWidth: sizes.text.contentMeasure,
    alignSelf: 'center',
    paddingHorizontal: layout.screenGutter,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget.min,
    marginTop: spacing[2],
    gap: spacing[2],
  },
  headerSide: {
    width: sizes.touchTarget.min,
    height: sizes.touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.title3,
    flex: 1,
    color: colors.text.primary,
  },
  bodyScroll: {
    flexShrink: 1,
    flexGrow: 0,
  },
  bodyContent: {
    gap: sizes.authSheet.rowGap,
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
  },
  lineBody: {
    gap: sizes.authSheet.rowGap,
  },
  foot: {
    paddingTop: spacing[3],
  },
}))
