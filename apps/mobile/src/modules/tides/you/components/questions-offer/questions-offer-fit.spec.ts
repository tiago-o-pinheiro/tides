import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../../lib/ttf-text-width'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { affectMap, layout, sizes, spacing, typography } from '@tides/styleguide'

const require_ = createRequire(import.meta.url)

const lineWidthDp = createTextWidth(
  require_.resolve('@expo-google-fonts/cormorant-garamond/CormorantGaramond_400Regular.ttf'),
)
const noteWidthDp = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf'),
)
const choiceWidthDp = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf'),
)

const lineLineCount = createGreedyLineCount(lineWidthDp)
const noteLineCount = createGreedyLineCount(noteWidthDp)
const choiceLineCount = createGreedyLineCount(choiceWidthDp)

const DEVICE_WIDTHS_DP = [320, 360, 393] as const
const NARROWEST_MEASURE_DP = DEVICE_WIDTHS_DP[0] - 2 * layout.screenGutter
const FONT_SCALE_CEILING = 2

const LINE = typography.reading
const NOTE = typography.label
const CHOICE = typography.action
const CHOICE_SCALE_CEILING = sizes.button.labelFontScaleCeiling
const CHOICE_LINE_ALLOWANCE = 2
const TOUCH_TARGET_FLOOR_DP = sizes.touchTarget.min

const measures = DEVICE_WIDTHS_DP.map((device) => device - 2 * layout.screenGutter)

/** One choice takes half the measure less the row gap, then its own two insets. */
const choiceLabelMeasureDp = (measureDp: number): number =>
  (measureDp - spacing[4]) / 2 - 2 * spacing[4]

const NARROWEST_CHOICE_LABEL_DP = choiceLabelMeasureDp(NARROWEST_MEASURE_DP)

const stringsFor = (locale: (typeof SUPPORTED_LOCALES)[number]) => ({
  line: dictionaries[locale]['you.questions.offer.line'],
  cadence: dictionaries[locale]['you.questions.offer.cadence'],
  accept: dictionaries[locale]['you.questions.offer.accept'],
  decline: dictionaries[locale]['you.questions.offer.decline'],
})

const choiceHeightDp = (label: string, measureDp: number, fontScale: number): number => {
  const scale = Math.min(fontScale, CHOICE_SCALE_CEILING)
  const lines = Math.min(
    choiceLineCount(label, CHOICE.fontSize * scale, choiceLabelMeasureDp(measureDp)),
    CHOICE_LINE_ALLOWANCE,
  )
  return Math.max(
    sizes.button.height.standard,
    2 * sizes.button.pillPaddingVertical + lines * CHOICE.lineHeight * scale,
  )
}

/** line · spacing[2] · note · spacing[6] · the taller of the two choices, in dp. */
const blockHeightDp = (
  locale: (typeof SUPPORTED_LOCALES)[number],
  measureDp: number,
  fontScale = 1,
): number => {
  const { line, cadence, accept, decline } = stringsFor(locale)
  return (
    lineLineCount(line, LINE.fontSize, measureDp) * LINE.lineHeight +
    spacing[2] +
    noteLineCount(cadence, NOTE.fontSize, measureDp) * NOTE.lineHeight +
    spacing[6] +
    Math.max(
      choiceHeightDp(accept, measureDp, fontScale),
      choiceHeightDp(decline, measureDp, fontScale),
    )
  )
}

const widestRunDp = (
  text: string,
  fontSize: number,
  widthDp: (run: string, size: number) => number,
): number => Math.max(...text.split(' ').map((run) => widthDp(run, fontSize)))

describe('[QuestionsOffer] the measured block', () => {
  it('Given every locale ships both sentences and both choices, should find all four under every line', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const { line, cadence, accept, decline } = stringsFor(locale)

      expect({
        locale,
        hasLine: line?.length > 0,
        hasCadence: cadence?.length > 0,
        hasAccept: accept?.length > 0,
        hasDecline: decline?.length > 0,
      }).toEqual({
        locale,
        hasLine: true,
        hasCadence: true,
        hasAccept: true,
        hasDecline: true,
      })
    }
  })

  it('Given the offer points at the portrait, should stay shorter than the portrait on every width', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const measure of measures) {
        expect({
          locale,
          measure,
          shorterThanPortrait: blockHeightDp(locale, measure) < affectMap.box,
        }).toEqual({ locale, measure, shorterThanPortrait: true })
      }
    }
  })

  it('Given 200 % type still grows the choices to their ceiling, should keep the offer shorter than the portrait there too', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const measure of measures) {
        expect({
          locale,
          measure,
          shorterThanPortrait:
            blockHeightDp(locale, measure, FONT_SCALE_CEILING) < affectMap.box,
        }).toEqual({ locale, measure, shorterThanPortrait: true })
      }
    }
  })

  it('Given the only overflow a scrolling page can have is horizontal, should keep every run inside the measure', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const { line, cadence } = stringsFor(locale)

      expect({
        locale,
        lineFits: widestRunDp(line, LINE.fontSize, lineWidthDp) <= NARROWEST_MEASURE_DP,
        noteFits: widestRunDp(cadence, NOTE.fontSize, noteWidthDp) <= NARROWEST_MEASURE_DP,
      }).toEqual({ locale, lineFits: true, noteFits: true })
    }
  })

  it('Given 200 % type on the narrowest device, should keep every unbreakable run inside the measure', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const { line, cadence } = stringsFor(locale)

      expect({
        locale,
        lineFits:
          widestRunDp(line, LINE.fontSize * FONT_SCALE_CEILING, lineWidthDp) <=
          NARROWEST_MEASURE_DP,
        noteFits:
          widestRunDp(cadence, NOTE.fontSize * FONT_SCALE_CEILING, noteWidthDp) <=
          NARROWEST_MEASURE_DP,
      }).toEqual({ locale, lineFits: true, noteFits: true })
    }
  })

})

describe('[QuestionsOffer] the two-choice row', () => {
  it('Given both compact labels stay on one line, should give each half the same height across locales, widths and font scales', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const measure of measures) {
        for (const fontScale of [1, 1.1, 1.3, FONT_SCALE_CEILING]) {
          const { accept, decline } = stringsFor(locale)
          expect(choiceHeightDp(accept, measure, fontScale)).toBe(
            choiceHeightDp(decline, measure, fontScale),
          )
          expect(choiceHeightDp(accept, measure, fontScale)).toBe(
            sizes.button.height.standard,
          )
        }
      }
    }
  })

  it('Given the row is two halves of the measure less its gap, should give each label 96pt on the narrowest device', () => {
    expect(NARROWEST_CHOICE_LABEL_DP).toBe(96)
  })

  it('Given the shared button defaults to 28pt insets, should record why the compact 16pt inset is required here', () => {
    const compMeasure =
      (NARROWEST_MEASURE_DP - spacing[4]) / 2 -
      2 * sizes.button.pillPaddingHorizontal
    const widestLabel = Math.max(
      ...SUPPORTED_LOCALES.flatMap((locale) => {
        const { accept, decline } = stringsFor(locale)
        return [accept, decline].map((label) =>
          choiceWidthDp(label, CHOICE.fontSize * CHOICE_SCALE_CEILING),
        )
      }),
    )

    expect(compMeasure).toBe(72)
    expect(widestLabel).toBeGreaterThan(compMeasure)
    expect(widestLabel).toBeLessThanOrEqual(NARROWEST_CHOICE_LABEL_DP)
  })

  it('Given a label clamps its own scale, should hold every locale on one line at that ceiling', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const { accept, decline } = stringsFor(locale)

      for (const label of [accept, decline]) {
        expect({
          locale,
          label,
          lines: choiceLineCount(
            label,
            CHOICE.fontSize * CHOICE_SCALE_CEILING,
            NARROWEST_CHOICE_LABEL_DP,
          ),
        }).toEqual({ locale, label, lines: 1 })
      }
    }
  })

  it('Given no label may be ellipsised, should keep every unbreakable run inside the label measure', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const { accept, decline } = stringsFor(locale)

      for (const label of [accept, decline]) {
        expect({
          locale,
          label,
          fits:
            widestRunDp(label, CHOICE.fontSize * CHOICE_SCALE_CEILING, choiceWidthDp) <=
            NARROWEST_CHOICE_LABEL_DP,
        }).toEqual({ locale, label, fits: true })
      }
    }
  })

  it('Given a longer locale wraps rather than shrinks, should keep the wrapped choice above the touch floor', () => {
    const twoLine = 'Sí, adelante'

    expect(
      choiceLineCount(
        twoLine,
        CHOICE.fontSize * CHOICE_SCALE_CEILING,
        NARROWEST_CHOICE_LABEL_DP,
      ),
    ).toBe(CHOICE_LINE_ALLOWANCE)
    expect(
      choiceHeightDp(twoLine, NARROWEST_MEASURE_DP, CHOICE_SCALE_CEILING),
    ).toBeGreaterThanOrEqual(TOUCH_TARGET_FLOOR_DP)
  })

  it('Given both halves stretch to one height, should never draw either below the touch floor at any scale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const measure of measures) {
        for (const fontScale of [1, 1.3, FONT_SCALE_CEILING]) {
          const { accept, decline } = stringsFor(locale)
          const row = Math.max(
            choiceHeightDp(accept, measure, fontScale),
            choiceHeightDp(decline, measure, fontScale),
          )

          expect({ locale, measure, fontScale, clearsFloor: row >= TOUCH_TARGET_FLOOR_DP }).toEqual(
            { locale, measure, fontScale, clearsFloor: true },
          )
        }
      }
    }
  })
})
