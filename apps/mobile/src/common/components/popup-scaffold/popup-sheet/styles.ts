import { StyleSheet } from 'react-native'
import { layout, radius, sizes, spacing } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  fill: {
    flex: 1,
  },
  host: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropFallback: {
    backgroundColor: colors.material.settingsFallbackScrim,
  },
  sheet: {
    width: '100%',
    overflow: 'hidden',
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
  },
  glass: {
    backgroundColor: colors.material.sheetGlass,
  },
  glassFallback: {
    backgroundColor: colors.material.sheetFallback,
  },
  content: {
    flexGrow: 1,
    flexShrink: 1,
    width: '100%',
    alignItems: 'center',
    paddingTop: spacing[6],
    paddingHorizontal: layout.screenGutter,
  },
  column: {
    flexGrow: 1,
    flexShrink: 1,
    width: '100%',
    maxWidth: sizes.text.contentMeasure,
    alignItems: 'center',
  },
}))
