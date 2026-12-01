import { widget } from '@tides/styleguide'

export type WhisperBudget = { maxFontSize: number; maxLines: number }

export type WhisperChrome = { horizontal: number; vertical: number }

export type WhisperType = { fontSize: number; lineHeight: number; maxLines: number }

export type FitWhisperTypeInput = {
  width: number
  height: number
  chrome: WhisperChrome
  budget: WhisperBudget
  fontScale?: number
}

const MEASURE_FLOOR_DP: Readonly<Record<number, number>> = widget.whisper.measureFloorDp

const DEEPEST_MEASURED_BUDGET = Math.max(...Object.keys(MEASURE_FLOOR_DP).map(Number))

const measureFloorDp = (lines: number, fontSize: number): number =>
  (MEASURE_FLOOR_DP[Math.min(lines, DEEPEST_MEASURED_BUDGET)]! * fontSize) /
  widget.whisper.measureFloorBase

/**
 * `TextWidget`'s `adjustsFontSizeToFit` compiles to
 * `setAutoSizeTextTypeUniformWithConfiguration(1, round(fontSize), 1, unit)` — a
 * hardcoded 1sp minimum that would shrink the whisper to illegibility instead of
 * holding the floor. The size is therefore fitted here, against the catalog's own
 * measured floors rather than against the day's string, so the type size is a
 * property of the cell and never changes from one day to the next.
 *
 * `null` means the cell cannot hold the whisper at the 15sp floor: the caller
 * renders the moon alone rather than a sentence cut mid-thought. A non-positive
 * reported dimension is unknown, never small — `getAppWidgetOptions` returns 0
 * for an options bundle a launcher has not written yet.
 */
export const fitWhisperType = ({
  width,
  height,
  chrome,
  budget,
  fontScale = 1,
}: FitWhisperTypeInput): WhisperType | null => {
  if (width <= 0 || height <= 0) return null

  const measure = width - chrome.horizontal
  const textHeight = height - chrome.vertical
  if (measure <= 0 || textHeight <= 0) return null

  const floorSize = Math.round(widget.whisper.minFontSize * fontScale)
  const ceilingSize = Math.max(floorSize, Math.round(budget.maxFontSize * fontScale))

  for (let fontSize = ceilingSize; fontSize >= floorSize; fontSize -= 1) {
    const lineHeight = Math.round(fontSize * widget.whisper.lineHeightRatio)
    const maxLines = Math.min(budget.maxLines, Math.floor(textHeight / lineHeight))
    if (maxLines < 1) continue
    if (measure >= measureFloorDp(maxLines, fontSize)) return { fontSize, lineHeight, maxLines }
  }
  return null
}
