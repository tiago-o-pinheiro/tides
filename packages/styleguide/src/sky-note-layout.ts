import { layout, spacing } from './spacing'
import { sizes } from './sizes'
import { typography } from './typography'

export const SKY_NOTE_COMPACT_MAX_WINDOW = 640
export const SKY_NOTE_FONT_SCALE_CEILING = 1.3
export const SKY_NOTE_LINES = 2
export const SKY_NOTE_INDENT = sizes.glyph.moon + spacing[3]
export const SKY_NOTE_MEASURE_FLOOR = 210
export const SKY_NOTE_LINE_ROUNDING_SLACK = 1

export const skyNoteMeasure = (windowWidth: number, fontScale: number): number =>
  (windowWidth - 2 * layout.screenGutter - SKY_NOTE_INDENT) / fontScale

export const skyNoteIsCompact = (
  windowWidth: number,
  windowHeight: number,
  fontScale: number,
): boolean =>
  windowHeight < SKY_NOTE_COMPACT_MAX_WINDOW ||
  skyNoteMeasure(windowWidth, fontScale) < SKY_NOTE_MEASURE_FLOOR

export const skyNoteLineHeight = (
  windowWidth: number,
  windowHeight: number,
  fontScale: number,
): number =>
  skyNoteIsCompact(windowWidth, windowHeight, fontScale)
    ? typography.skyNoteCompact.lineHeight
    : typography.voiceSmall.lineHeight

export const skyNoteLines = (): typeof SKY_NOTE_LINES => SKY_NOTE_LINES

export const skyNoteReserve = (
  windowWidth: number,
  windowHeight: number,
  fontScale = 1,
): number =>
  spacing[4] +
  SKY_NOTE_LINES * skyNoteLineHeight(windowWidth, windowHeight, fontScale) * fontScale +
  SKY_NOTE_LINES * SKY_NOTE_LINE_ROUNDING_SLACK
