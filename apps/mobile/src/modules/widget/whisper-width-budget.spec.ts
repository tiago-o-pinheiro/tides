/**
 * The replacement for the retired `whisper.longMaxChars` / `shortMaxChars`: a
 * character count is not a width budget, so the ceiling the widget honours is a
 * measured one. When a case fails here the response is a designer ruling — the
 * string's rhythm changes, or `measureFloorDp` rises — never a silent
 * shortening and never a wider clamp. See
 * `.claude/design/widget-2x2-whisper-budget-2026-08-09.md` §5, §7.1.
 */
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  SvgWidget: 'SvgWidget',
  TextWidget: 'TextWidget',
}))

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

import { expandSkyNoteWorstCases } from '@tides/insights'
import { widget } from '@tides/styleguide'
import {
  skyWidgetRowChrome,
  skyWidgetRowWhisperWidth,
} from './components/sky-widget-row/sky-widget-row'
import {
  skyWidgetSmallChrome,
  skyWidgetSmallWhisperWidth,
} from './components/sky-widget-small/sky-widget-small'
import { cormorantItalicLineCount, cormorantItalicWidthDp } from './cormorant-italic-advances'
import { fitWhisperType, type WhisperChrome } from './fit-whisper-type'

const CATALOG = expandSkyNoteWorstCases((text) =>
  cormorantItalicWidthDp(text, widget.whisper.measureFloorBase),
)

const WIDEST_CONCEIVABLE_MEASURE_DP = 600

const catalogFitsWithin = (lines: number, fontSize: number, measureDp: number): boolean =>
  CATALOG.every((entry) => cormorantItalicLineCount(entry.text, fontSize, measureDp) <= lines)

const catalogFloorDp = (lines: number, fontSize: number): number => {
  let narrowest = 1
  let widest = WIDEST_CONCEIVABLE_MEASURE_DP
  while (narrowest < widest) {
    const candidate = Math.floor((narrowest + widest) / 2)
    if (catalogFitsWithin(lines, fontSize, candidate)) widest = candidate
    else narrowest = candidate + 1
  }
  return narrowest
}

const overflowing = (lines: number, fontSize: number, measureDp: number): readonly string[] =>
  CATALOG.map((entry) => ({
    entry,
    lines: cormorantItalicLineCount(entry.text, fontSize, measureDp),
  }))
    .filter((measured) => measured.lines > lines)
    .map(
      (measured) =>
        `${measured.entry.coordinate} :: "${measured.entry.text}" :: ${measured.lines} lines at ${fontSize}sp in ${measureDp.toFixed(1)}dp against a budget of ${lines}`,
    )

const BUDGETS = [widget.whisper.small, widget.whisper.medium, widget.whisper.large] as const

const FONT_SCALES = [1, 1.15, widget.fontScaleCeiling] as const

const NO_CHROME: WhisperChrome = { horizontal: 0, vertical: 0 }

const SWEPT_MEASURE_DP = 320

const SWEPT_TEXT_HEIGHT_DP = 200

type Opening = { fontSize: number; maxLines: number; measureDp: number }

const narrowestOpenings = (): readonly Opening[] => {
  const narrowest = new Map<string, Opening>()
  for (const budget of BUDGETS) {
    for (const fontScale of FONT_SCALES) {
      for (let measureDp = 1; measureDp <= SWEPT_MEASURE_DP; measureDp += 1) {
        for (let textHeight = 1; textHeight <= SWEPT_TEXT_HEIGHT_DP; textHeight += 1) {
          const fitted = fitWhisperType({
            width: measureDp,
            height: textHeight,
            chrome: NO_CHROME,
            budget,
            fontScale,
          })
          if (fitted === null) continue
          const key = `${fitted.fontSize}|${fitted.maxLines}`
          const seen = narrowest.get(key)
          if (seen === undefined || measureDp < seen.measureDp) {
            narrowest.set(key, { fontSize: fitted.fontSize, maxLines: fitted.maxLines, measureDp })
          }
        }
      }
    }
  }
  return [...narrowest.values()]
}

describe('[whisper width budget] no word is wider than the measure', () => {
  it('Given a greedy break that cannot split a word, should keep every word in the catalog inside the narrowest floor the table declares — a wider word wraps in Android and not in the model, which makes every derived floor in this file wrong while every other assertion here keeps passing', () => {
    const narrowestFloorDp = Math.min(...Object.values(widget.whisper.measureFloorDp))
    const overhanging = CATALOG.flatMap((entry) =>
      entry.text
        .split(' ')
        .map((word) => ({
          word,
          dp: cormorantItalicWidthDp(word, widget.whisper.measureFloorBase),
        }))
        .filter((measured) => measured.dp > narrowestFloorDp)
        .map(
          (measured) =>
            `${entry.coordinate} :: "${measured.word}" :: ${measured.dp.toFixed(2)}dp at ${widget.whisper.measureFloorBase}sp against a floor of ${narrowestFloorDp}dp`,
        ),
    )

    expect(overhanging).toEqual([])
  })
})

describe('[whisper width budget] the floor table is the catalog', () => {
  it('Given the shipped sky-note catalog, should need exactly the floors the tokens declare at the base size', () => {
    const measured = Object.fromEntries(
      Object.keys(widget.whisper.measureFloorDp).map((lines) => [
        lines,
        catalogFloorDp(Number(lines), widget.whisper.measureFloorBase),
      ]),
    )

    expect(measured).toEqual({ ...widget.whisper.measureFloorDp })
  })

  it('Given sizes above the base, should stay within the whole-dp rounding of the base floor, scaled by size, of the linearly scaled floor — the ratio the fitter assumes', () => {
    for (const fontSize of [16, 17, 20, 21]) {
      for (const lines of [1, 2, 3, 4] as const) {
        const scaled =
          (widget.whisper.measureFloorDp[lines] * fontSize) / widget.whisper.measureFloorBase

        const measured = catalogFloorDp(lines, fontSize)
        const baseRoundingScaled = fontSize / widget.whisper.measureFloorBase

        expect(scaled - measured).toBeLessThanOrEqual(baseRoundingScaled)
        expect(measured - scaled).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('[whisper width budget] every cell the gate opens', () => {
  it('Given every size and line budget the fitter can return, should wrap every catalog string inside that budget at the narrowest measure it opens for', () => {
    const failures = narrowestOpenings().flatMap((opening) =>
      overflowing(opening.maxLines, opening.fontSize, opening.measureDp),
    )

    expect(failures).toEqual([])
  })

  it('Given the 2x2, should stay shut until a 144dp cell and then hold the whole catalog in three lines', () => {
    const sideOf = (side: number) =>
      fitWhisperType({
        width: side,
        height: side,
        chrome: skyWidgetSmallChrome,
        budget: widget.whisper.small,
      })

    expect(sideOf(143)).toBeNull()
    expect(sideOf(144)).toEqual({ fontSize: 15, lineHeight: 22, maxLines: 3 })
    expect(overflowing(3, 15, skyWidgetSmallWhisperWidth(144))).toEqual([])
  })

  it('Given a real four-column 4x2 cell, should leave the raised third line dormant — it fires only in the narrow resize band', () => {
    const fourColumn = 330
    const fitted = fitWhisperType({
      width: fourColumn,
      height: 110,
      chrome: skyWidgetRowChrome('medium'),
      budget: widget.whisper.medium,
    })

    expect(fitted?.maxLines).toBe(3)
    expect(overflowing(2, fitted!.fontSize, skyWidgetRowWhisperWidth(fourColumn, 'medium'))).toEqual(
      [],
    )
  })
})
