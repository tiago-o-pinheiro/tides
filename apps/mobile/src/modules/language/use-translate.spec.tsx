import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { SUPPORTED_LOCALES, type SupportedLocale } from '@tides/translations'

const mocks = { language: 'en' as SupportedLocale }

vi.mock('../../core/constants/app.constants', () => ({ APP_NAME: 'TestApp' }))

vi.mock('./language-context', () => ({
  useLanguageContext: () => ({
    language: mocks.language,
    setLanguage: async () => true,
  }),
}))

import { useTranslate } from './use-translate'

const renderDisclosureFor = (locale: SupportedLocale): string => {
  mocks.language = locale
  const captured: { current: string | undefined } = { current: undefined }
  const Probe = () => {
    const t = useTranslate()
    captured.current = t('notice.horoscope.share.disclosure')
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  if (captured.current === undefined) throw new Error(`no translation captured for ${locale}`)
  return captured.current
}

const EXPECTED_MARK_PHRASE: Record<SupportedLocale, string> = {
  en: 'the TestApp name',
  es: 'el nombre de TestApp',
  'pt-br': 'o nome do TestApp',
}

describe('[useTranslate] notice.horoscope.share.disclosure — real translate(), real interpolation', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given locale %s, should interpolate the app name from its source rather than a hardcoded brand word',
    (locale) => {
      const composed = renderDisclosureFor(locale)
      expect(composed).toContain(EXPECTED_MARK_PHRASE[locale])
      expect(composed).not.toContain('Tides')
      expect(composed).not.toContain('${appName}')
    },
  )
})
