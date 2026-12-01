import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => ({
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { FONT_FAMILIES, radius, sizes, spacing, typography } from '@tides/styleguide'
import { stylesFor as sharePillStylesFor } from '../../modules/tides/components/horoscope-share-card/share-pill/styles'

const sharePillStyles = sharePillStylesFor('dark')

const SHEET_RHYTHM: readonly number[] = [
  spacing[1],
  spacing[2],
  spacing[3],
  spacing[4],
  spacing[6],
  spacing[8],
  spacing[13],
]

describe('[sheet grammar] one eyebrow', () => {
  it('Given the eyebrow is a functional label, should stay in the DM Sans register in sentence case', () => {
    expect(typography.eyebrow.fontFamily).toBe(FONT_FAMILIES.secondaryMedium)
    expect(typography.eyebrow).not.toHaveProperty('textTransform')
    expect(typography.eyebrow.letterSpacing).toBe(0)
  })

  it('Given a date, should be the only tracked capitals', () => {
    expect(typography.eyebrowDate.fontFamily).toBe(FONT_FAMILIES.secondaryMedium)
    expect(typography.eyebrowDate.textTransform).toBe('uppercase')
    expect(typography.eyebrowDate.letterSpacing).toBe(1.2)
  })
})

describe('[sheet grammar] one heading size', () => {
  it('Given the sheet heading, should be a non-page Cormorant heading at 28 on the title2 line', () => {
    expect(typography.title2.fontSize).toBe(28)
    expect(typography.title2.fontFamily).toBe(FONT_FAMILIES.primaryMedium)
  })

  it('Given the dormant paywall promise, should keep its italic light 28/38', () => {
    expect({
      fontFamily: typography.paywallPromise.fontFamily,
      fontSize: typography.paywallPromise.fontSize,
      lineHeight: typography.paywallPromise.lineHeight,
    }).toEqual({ fontFamily: FONT_FAMILIES.primaryItalicLight, fontSize: 28, lineHeight: 38 })
  })
})

describe('[sheet grammar] titles', () => {
  it.each([
    ['title1', typography.title1],
    ['title2', typography.title2],
    ['title3', typography.title3],
    ['title4', typography.title4],
  ])('Given %s, should be upright Cormorant 500', (_name, token) => {
    expect(token.fontFamily).toBe(FONT_FAMILIES.primaryMedium)
  })

  it('Given the sizes, should step down from title1 to title4', () => {
    const sizesDescending = [typography.title1, typography.title2, typography.title3, typography.title4].map(
      (token) => token.fontSize,
    )
    expect(sizesDescending).toEqual([...sizesDescending].sort((a, b) => b - a))
  })
})

describe('[sheet grammar] the rhythm', () => {
  const settingsRhythm = {
    rowGap: sizes.settings.rowGap,
    sectionGapTop: sizes.settings.sectionGapTop,
    sectionGapFirst: sizes.settings.sectionGapFirst,
    sectionHeaderGapBottom: sizes.settings.sectionHeaderGapBottom,
    textBreath: sizes.sheet.textBreath,
  }

  it.each(Object.entries(settingsRhythm))(
    'Given %s, should be one of the sanctioned sheet intervals',
    (_name, value) => {
      expect(SHEET_RHYTHM).toContain(value)
    },
  )
})

describe('[sheet grammar] one button corner', () => {
  it('Given the share affordance, should carry the commit pill’s corner rather than a capsule', () => {
    expect(sharePillStyles.pill.borderRadius).toBe(radius.xl)
  })
})
