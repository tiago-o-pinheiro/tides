import { Platform, StyleSheet } from 'react-native'
import { radius, spacing, typography } from '@tides/styleguide'
import { byScheme } from '@tides/ui/theme'

export const HAZE_MAX_WIDTH = 360
export const HAZE_VIEWPORT_RATIO = 0.88
export const HAZE_HORIZONTAL_INSET = spacing[5]
export const HAZE_BOTTOM_GAP = spacing[3]

export const stylesFor = byScheme((colors, scheme) => StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
    elevation: 100,
  },
  band: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...(scheme === 'light'
      ? Platform.select({ ios: { shadowOpacity: 0 }, android: { elevation: 0 } })
      : Platform.select({
          ios: {
            shadowColor: colors.sage.hue,
            shadowOpacity: 0.22,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 0 },
          },
          android: {
            elevation: 12,
          },
        })),
  },
  wash: {
    ...StyleSheet.absoluteFillObject,
  },
  hairline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.material.hairlineCream,
  },
  hairlineTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.material.hairlineCreamStrong,
  },
  text: {
    ...typography.body,
    color: colors.text.primary,
    textAlign: 'left',
  },
}))
