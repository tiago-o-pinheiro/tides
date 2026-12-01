import { layout, sizes, spacing, typography } from '@tides/styleguide'

export type LineCounter = (text: string, fontSize: number, availableDp: number) => number

export type EssayLineCounters = {
  regular: LineCounter
  italic: LineCounter
  italicVoice: LineCounter
}

export const FLOOR_DEVICE_WIDTH_DP = 320

const { openerLines, titleScaleCeiling, openerScaleCeiling } = sizes.you.essay

export const essayCardMeasureDp = (deviceWidthDp: number): number =>
  deviceWidthDp -
  2 * layout.screenGutter -
  2 * spacing[5] -
  sizes.glyph.action -
  spacing[4]

export const essaySheetTitleMeasureDp = (deviceWidthDp: number): number =>
  Math.min(sizes.text.contentMeasure, deviceWidthDp - 2 * layout.screenGutter)

export const findEssayWidthViolations = (
  essay: { title: string; opener: string },
  counters: EssayLineCounters,
  deviceWidthDp: number = FLOOR_DEVICE_WIDTH_DP,
): string[] => {
  const violations: string[] = []
  const cardMeasure = essayCardMeasureDp(deviceWidthDp)

  const cardTitleLines = counters.regular(
    essay.title,
    typography.reading.fontSize * titleScaleCeiling,
    cardMeasure,
  )
  if (cardTitleLines > 2) violations.push(`title takes ${cardTitleLines} lines on the card`)

  const sheetTitleLines = counters.italic(
    essay.title,
    typography.title3.fontSize * titleScaleCeiling,
    essaySheetTitleMeasureDp(deviceWidthDp),
  )
  if (sheetTitleLines > sizes.text.modalTitleLines) {
    violations.push(`title takes ${sheetTitleLines} lines in the sheet`)
  }

  const openerLineCount = counters.italicVoice(
    essay.opener,
    typography.voiceSmall.fontSize * openerScaleCeiling,
    cardMeasure,
  )
  if (openerLineCount > openerLines) {
    violations.push(`opening line takes ${openerLineCount} lines on the card`)
  }
  return violations
}
