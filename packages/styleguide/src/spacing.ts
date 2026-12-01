import { TAB_LABEL_FONT_SCALE_CEILING } from './tab-bar-scale'
import { typography } from './typography'

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  11: 44,
  12: 48,
  13: 56,
  14: 64,
} as const

export type SpacingToken = keyof typeof spacing

export const space = {
  xs: spacing[1],
  sm: spacing[2],
  md: spacing[3],
  lg: spacing[5],
  xl: spacing[8],
  xxl: spacing[13],
} as const

export type SpaceAlias = keyof typeof space

const tabLabelLineHeightMax =
  Math.round(typography.tabLabel.lineHeight * TAB_LABEL_FONT_SCALE_CEILING * 10) / 10

export const layout = {
  screenGutter: spacing[6],
  group: {
    pad: spacing[5],
    padRaised: spacing[6],
    inner: spacing[2],
    part: spacing[4],
    cardGap: spacing[3],
    section: spacing[12],
  },
  tabBar: {
    veilHeight: 150,
    rowPaddingTop: spacing[2],
    rowPaddingBottom: spacing[8],
    rowPaddingHorizontal: spacing[4],
    gap: spacing[2],
    slotPaddingHorizontal: spacing[3],
    slotMinWidth: spacing[14],
    targetHeight: spacing[12],
    barWidth: 24,
    barHeight: 3,
    barInset: 2,
    barGap: 4,
    /**
     * A constant, not a measurement: `TabBarLabel` caps its rendered line height
     * at `sizes.tabBar.labelFontScaleCeiling` on both platforms, so the nav's
     * reserve is exact without plumbing font scale into Today / Journey / Echoes.
     */
    labelLineHeightMax: tabLabelLineHeightMax,
    todayClearance: spacing[4],
  },
} as const

export type LayoutToken = keyof typeof layout
