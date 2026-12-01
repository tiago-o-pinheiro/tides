import { createRequire } from 'node:module'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

import {
  cappedFontScale,
  renderedLineHeight,
  sizes,
  spacing,
  typography,
  type LineHeightPlatform,
} from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../tides/lib/ttf-text-width'
import { signinFontScaleCeiling } from '../components/entry-portrait/signin-font-scale'

type Locale = (typeof SUPPORTED_LOCALES)[number]

const resolveFont = (file: string) => createRequire(import.meta.url).resolve(file)

const promiseLineCount = createGreedyLineCount(
  createTextWidth(resolveFont('@expo-google-fonts/cormorant-garamond/CormorantGaramond_500Medium.ttf')),
)
const bodyLineCount = createGreedyLineCount(
  createTextWidth(resolveFont('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf')),
)

type Phone = {
  name: string
  platform: LineHeightPlatform
  width: number
  height: number
  top: number
  bottom: number
}

const PHONES: readonly Phone[] = [
  { name: 'iPhone SE', platform: 'ios', width: 375, height: 667, top: 20, bottom: 0 },
  { name: 'iPhone 15', platform: 'ios', width: 393, height: 852, top: 59, bottom: 34 },
  { name: 'iPhone 15 Pro Max', platform: 'ios', width: 430, height: 932, top: 59, bottom: 34 },
  { name: 'Android 360', platform: 'android', width: 360, height: 800, top: 24, bottom: 24 },
  { name: 'Android 393', platform: 'android', width: 393, height: 873, top: 24, bottom: 24 },
  { name: 'Android 412', platform: 'android', width: 412, height: 915, top: 28, bottom: 24 },
]

const FONT_SCALES = [1, 1.3, 2] as const
const MIN_GAP = spacing[4]

const finePrintCeilingOf = (phone: Phone) =>
  phone.height < sizes.signin.compactWindowHeight ? sizes.signin.fontScaleCeilingCompact : 1.6

const lineHeightOf = (
  lineHeight: number,
  phone: Phone,
  scale: number,
  ceiling: number,
) => renderedLineHeight(lineHeight, phone.platform, scale, ceiling)

const textBottomOf = (phone: Phone, scale: number, locale: Locale) => {
  const ceiling = signinFontScaleCeiling(phone.height)
  const column = phone.width - 2 * sizes.signin.panelPadding
  const glyphScale = cappedFontScale(scale, ceiling)
  const promiseLines = promiseLineCount(
    dictionaries[locale]['signin.promise.title'],
    typography.signinPromise.fontSize * glyphScale,
    column,
  )
  const subLines = bodyLineCount(
    dictionaries[locale]['signin.promise.sub'],
    typography.body.fontSize * glyphScale,
    column,
  )
  return (
    phone.top +
    spacing[2] +
    lineHeightOf(typography.signinBrand.lineHeight, phone, scale, ceiling) +
    spacing[6] +
    promiseLines * lineHeightOf(typography.signinPromise.lineHeight, phone, scale, ceiling) +
    spacing[3] +
    subLines * lineHeightOf(typography.body.lineHeight, phone, scale, ceiling)
  )
}

const panelHeightOf = (phone: Phone, scale: number, locale: Locale) => {
  const termsLine = dictionaries[locale]['auth.terms.line']
    .replace('${terms}', dictionaries[locale]['auth.terms.terms-link'])
    .replace('${privacy}', dictionaries[locale]['auth.terms.privacy-link'])
  const termsLines = bodyLineCount(
    termsLine,
    typography.label.fontSize * cappedFontScale(scale, finePrintCeilingOf(phone)),
    phone.width - 2 * sizes.signin.panelPadding,
  )
  const buttons =
    phone.platform === 'ios'
      ? 2 * sizes.signin.buttonHeight + sizes.signin.buttonGap + sizes.signin.brandGap + sizes.touchTarget.min
      : 2 * sizes.signin.buttonHeight + sizes.signin.buttonGap
  return (
    sizes.signin.panelPadding +
    buttons +
    sizes.signin.promiseGap +
    termsLines * lineHeightOf(typography.label.lineHeight, phone, scale, finePrintCeilingOf(phone)) +
    sizes.signin.subGap +
    sizes.touchTarget.min +
    phone.bottom +
    spacing[4]
  )
}

describe('[A.1 fit]', () => {
  it('Given every phone, font scale and locale, should keep the sub above the panel', () => {
    const covered = PHONES.flatMap((phone) =>
      FONT_SCALES.flatMap((scale) =>
        SUPPORTED_LOCALES.map((locale) => ({
          label: `${phone.name} @${scale} ${locale}`,
          gap: phone.height - panelHeightOf(phone, scale, locale) - textBottomOf(phone, scale, locale),
        })),
      ),
    )
      .filter(({ gap }) => gap < MIN_GAP)
      .map(({ label, gap }) => `${label} :: ${Math.round(gap)}`)

    expect(covered).toEqual([])
  })
})
