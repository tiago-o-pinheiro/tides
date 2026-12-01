import { StyleSheet } from 'react-native'
import { radius, sizes } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const stylesFor = byScheme((colors, scheme) => StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    overflow: 'hidden',
  },
  blurHairline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.ink.wash,
  },
  fallbackFill: {
    position: 'absolute',
    top: sizes.settings.fallbackTopInset,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.material.settingsSurfaceOpaque,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    ...(scheme === 'light'
      ? { shadowOpacity: 0, elevation: 0 }
      : {
          shadowColor: '#000',
          shadowOpacity: 0.55,
          shadowRadius: 30,
          shadowOffset: { width: 0, height: -20 },
          elevation: 24,
        }),
  },
  content: {
    flex: 1,
  },
  stageContainer: {
    flex: 1,
  },
  stageLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  listScroll: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
}))
