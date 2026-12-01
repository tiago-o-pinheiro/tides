/**
 * A spec that stubs `t` cannot see a translation defect. The reading's
 * accessibility label is composed — eyebrow (itself interpolated with the
 * week range), then title, then body — so it is asserted here as a whole
 * sentence, in every locale, through the real `translate()`.
 */
import { describe, expect, it } from 'vitest'
import type { Models } from '@tides/models'
import { SUPPORTED_LOCALES, translate, type SupportedLocale } from '@tides/translations'
import type { TranslateFn } from '../../language'
import { deriveReadingProps } from './derive-reading-props'

const TITLE = 'The week asks for less'
const BODY = 'Some of it will keep.'

const horoscope = {
  id: 'horoscope-1',
  title: TITLE,
  body: BODY,
  contextJson: {
    weekStart: '2026-08-24T00:00:00.000Z',
    weekEnd: '2026-08-31T00:00:00.000Z',
  },
} as unknown as Models.InsightItem

const translateFor =
  (locale: SupportedLocale): TranslateFn =>
  (id, replace) =>
    translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, locale)

const propsFor = (locale: SupportedLocale) =>
  deriveReadingProps({
    isPremium: true,
    status: 'ready',
    horoscope,
    language: locale,
    t: translateFor(locale),
    timeZone: 'Europe/Madrid',
    reduceMotion: false,
  })

describe('[deriveReadingProps] the label a screen reader actually hears', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given %s, should read as one sentence with no unresolved placeholder',
    (locale) => {
      const label = propsFor(locale)?.a11yLabel ?? ''

      expect(label).not.toContain('${')
      expect(label).toContain(TITLE)
      expect(label).toContain(BODY)
      expect(label.endsWith(BODY)).toBe(true)
    },
  )

  it.each(SUPPORTED_LOCALES)('Given %s, should open by naming the week', (locale) => {
    const props = propsFor(locale)
    expect(props?.a11yLabel.startsWith(`${props.eyebrow}. `)).toBe(true)
    expect(props?.eyebrow).toContain(props?.weekRange ?? '')
    expect(props?.weekRange).not.toBe('')
  })

  it.each(SUPPORTED_LOCALES)(
    'Given %s, should hand the open hint a real sentence rather than a key',
    (locale) => {
      const hint = propsFor(locale)?.a11yHintOpen ?? ''
      expect(hint).not.toMatch(/^notice\./)
      expect(hint).not.toContain('${')
      expect(hint.length).toBeGreaterThan(0)
    },
  )
})
