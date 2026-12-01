import { StyleSheet } from 'react-native'
import { sizes, typography } from '@tides/styleguide'

const hitSlopX = (sizes.stepper.arrowTarget - sizes.stepper.arrowVisualWidth) / 2

export const arrowHitSlop = { left: hitSlopX, right: hitSlopX } as const

export const styles = StyleSheet.create({
  pressable: {
    width: sizes.stepper.arrowVisualWidth,
    height: sizes.stepper.arrowTarget,
  },
  arrow: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowGlyph: {
    ...typography.settingsBigValue,
    fontVariant: ['tabular-nums'],
  },
})
