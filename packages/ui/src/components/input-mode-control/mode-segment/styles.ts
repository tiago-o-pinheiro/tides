import { StyleSheet } from 'react-native'
import { radius, sizes, spacing, typography } from '@tides/styleguide'

export const styles = StyleSheet.create({
  segment: {
    minHeight: sizes.voice.modeSegment,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3] + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1] + 2,
  },
  label: {
    ...typography.tabLabel,
  },
})

export const SEGMENT_HIT_SLOP = { top: 4, bottom: 4, left: 0, right: 0 } as const
