import { describe, expect, it, vi } from 'vitest'
import { widget } from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { MOOD_WORD_KEYS } from '../tides/tides.layout'
import {
  descriptorAvailableWidthDp,
  descriptorWidthDp,
  fitDescriptorFontSize,
} from './fit-descriptor-font-size'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))


const { maxFontSize, minFontSize } = widget.today.descriptorType

const NARROWEST_AVAILABLE = descriptorAvailableWidthDp(widget.today.size)

const shippedMoodWords = SUPPORTED_LOCALES.flatMap((locale) =>
  MOOD_WORD_KEYS.map((key) => ({ locale, word: dictionaries[locale][key] as string })),
)

describe('[descriptorAvailableWidthDp]', () => {
  it('Given the narrowest 2×2 widget, should open the descriptor to the 8dp gutter rather than the 16dp padding — 94dp, not 78dp', () => {
    expect(NARROWEST_AVAILABLE).toBe(94)
  })
})

describe('[fitDescriptorFontSize]', () => {
  it('Given a word that already fits at the ceiling, should not shrink it at all', () => {
    expect(fitDescriptorFontSize('sad', NARROWEST_AVAILABLE)).toBe(maxFontSize)
  })

  it('Given a word too wide at the ceiling, should return the exact size that fills the measure — not the library autosize, which has a 1sp floor', () => {
    const fitted = fitDescriptorFontSize('desassossegado', NARROWEST_AVAILABLE)

    expect(fitted).toBeLessThan(maxFontSize)
    expect(fitted).toBeGreaterThan(minFontSize)
    expect(descriptorWidthDp('desassossegado', fitted)).toBeCloseTo(NARROWEST_AVAILABLE, 6)
  })

  it('Given a word that cannot fit even at the floor, should clamp at the floor rather than shrink toward illegibility', () => {
    const fitted = fitDescriptorFontSize('desassossegadamente'.repeat(3), NARROWEST_AVAILABLE)

    expect(fitted).toBe(minFontSize)
  })

  it('Given the 14-character worst case, should fit on one line at the floor with room to spare', () => {
    expect(descriptorWidthDp('desassossegado', minFontSize)).toBeLessThan(NARROWEST_AVAILABLE)
  })

  it('Given every shipped mood word in every locale, should fit on one line inside the narrowest widget at the size it is given', () => {
    const overflowing = shippedMoodWords
      .map(({ locale, word }) => ({
        locale,
        word,
        width: descriptorWidthDp(word, fitDescriptorFontSize(word, NARROWEST_AVAILABLE)),
      }))
      .filter(({ width }) => width > NARROWEST_AVAILABLE + 0.0001)

    expect(overflowing).toEqual([])
  })

  it('Given every shipped mood word, should never need to shrink below the ceiling at all — the catalogue is well inside the measure', () => {
    const shrunk = shippedMoodWords.filter(
      ({ word }) => fitDescriptorFontSize(word, NARROWEST_AVAILABLE) !== maxFontSize,
    )

    expect(shrunk).toEqual([])
  })

  it('Given an empty string, should return the ceiling rather than divide by zero', () => {
    expect(fitDescriptorFontSize('', NARROWEST_AVAILABLE)).toBe(maxFontSize)
  })
})
