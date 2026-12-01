import {
  renderedLineHeightScale,
  sizes,
  spacing,
  typography,
  type LineHeightPlatform,
} from '@tides/styleguide'

/** Mirrors the `maxFontSizeMultiplier` each role carries in `arrival-block.tsx`. */
export const ARRIVAL_FONT_SCALE_CEILING = {
  title: 1.3,
  body: 1.4,
  button: 1.3,
} as const

const ANDROID_ONE_LINE_BODY_ABOVE = 1.5

const scaled = (
  lineHeight: number,
  fontScale: number,
  ceiling: number,
  platform: LineHeightPlatform,
): number => lineHeight * renderedLineHeightScale(platform, fontScale, ceiling)

export const arrivalBodyLines = (fontScale: number, platform: LineHeightPlatform): 1 | 2 =>
  platform === 'android' && fontScale > ANDROID_ONE_LINE_BODY_ABOVE ? 1 : 2

/**
 * The height the arrival occupies at rest — and therefore the height the wait
 * line is centred in, so the orb never resizes when the reflection lands. One
 * function, read by the block, by Today's `orbSize` memo and by the height budget.
 */
export const arrivalSlotHeight = (
  fontScale = 1,
  platform: LineHeightPlatform = 'ios',
): number =>
  sizes.arrival.ruleHeight +
  spacing[4] +
  scaled(typography.title3.lineHeight, fontScale, ARRIVAL_FONT_SCALE_CEILING.title, platform) +
  spacing[3] +
  scaled(typography.voiceSmall.lineHeight, fontScale, ARRIVAL_FONT_SCALE_CEILING.body, platform) *
    arrivalBodyLines(fontScale, platform) +
  spacing[2] +
  sizes.button.compactHeight
