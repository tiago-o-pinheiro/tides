import { StyleSheet } from 'react-native'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.base,
  },
  canvas: {
    flex: 1,
    backgroundColor: colors.background.base,
  },
  content: {
    flex: 1,
  },
  tabBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  androidBlurFallbackScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.material.settingsFallbackScrim,
  },
}))
