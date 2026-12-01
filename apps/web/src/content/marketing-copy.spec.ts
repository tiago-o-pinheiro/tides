import { dictionaries } from '@tides/translations'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '../core/constants'
import { LOCALES } from '../core/locale'
import { getMarketingCopy } from './index'

const SKY_AND_ASTROLOGY_WORDS =
  /\b(moon|moons|lunar|luna|lunas|lua|luas|astrolog\w*|astrol\w*|horoscop\w*|horósc\w*|zodiac\w*|zodíac\w*|planet\w*|planeta\w*|constellat\w*|constela\w*|natal|sky|skies|cielo|céu|stars?|estrellas?|estrelas?)\b/i

const EXAMPLE_MONTH = { en: 'september', es: 'septiembre', 'pt-br': 'setembro' } as const

const collectStrings = (value: unknown, found: string[] = []): string[] => {
  if (typeof value === 'string') found.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, found))
  else if (value !== null && typeof value === 'object') {
    Object.values(value).forEach((item) => collectStrings(item, found))
  }
  return found
}

describe('[getMarketingCopy]', () => {
  it.each(LOCALES)('Given %s, should lift the export prompt and the orb words from the app dictionary', (locale) => {
    const app = dictionaries[locale]

    expect(getMarketingCopy(locale).site.hero.orb.words).toEqual([
      app['today.mood.0'],
      app['today.mood.1'],
      app['today.mood.2'],
      app['today.mood.3'],
      app['today.mood.4'],
    ])
  })

  it.each(LOCALES)('Given %s, should leave no unfilled placeholder anywhere in the rendered content', (locale) => {
    for (const value of collectStrings(getMarketingCopy(locale))) {
      expect(value, value).not.toContain('${')
    }
  })

  it.each(LOCALES)('Given %s, should name no astrology, moon or sky anywhere', (locale) => {
    for (const value of collectStrings(getMarketingCopy(locale))) {
      expect(value, value).not.toMatch(SKY_AND_ASTROLOGY_WORDS)
    }
  })

  it.each(LOCALES)('Given %s, should name no subscription anywhere on the site', (locale) => {
    for (const value of collectStrings(getMarketingCopy(locale))) {
      expect(value, value).not.toMatch(/tides ?\+|trial|subscri|suscri|assinat|premium|paywall/i)
    }
  })

  it.each(LOCALES)('Given %s, should leave no string empty', (locale) => {
    const strings = collectStrings(getMarketingCopy(locale))

    expect(strings.length).toBeGreaterThan(0)
    for (const value of strings) expect(value.trim().length).toBeGreaterThan(0)
  })

  it.each(LOCALES)('Given %s, should carry four rows in privacy and no removed field', (locale) => {
    const { site } = getMarketingCopy(locale)

    expect(site.privacy.rows).toHaveLength(4)
    expect(site).not.toHaveProperty('also')
    expect(site.footer).not.toHaveProperty('tagline')
  })

  it.each(LOCALES)('Given %s, should never say free, nor name a reflection, anywhere', (locale) => {
    for (const value of collectStrings(getMarketingCopy(locale))) {
      expect(value, value).not.toMatch(/\b(free|gratis|gratuit\w*|grátis|reflection|reflexi[oó]n|reflexão)\b/i)
    }
  })

  it.each(LOCALES)('Given %s, should keep every title and the hero free of an em dash', (locale) => {
    const { meta, site } = getMarketingCopy(locale)

    for (const value of [meta.title, meta.privacy.title, meta.terms.title, site.hero.title]) {
      expect(value, value).not.toContain('\u2014')
    }
  })

  it.each(LOCALES)('Given %s, should name the page a private mood journal in the title', (locale) => {
    const category = { en: 'private mood journal', es: 'diario emocional privado', 'pt-br': 'diário de humor privado' }

    expect(getMarketingCopy(locale).meta.title).toContain(category[locale])
  })

  it.each(LOCALES)('Given %s, should state the footer facts and the closing languages', (locale) => {
    const { footer, hero, download } = getMarketingCopy(locale).site

    expect(footer.year).toBe(2026)
    expect(footer.brand).toBe(APP_NAME)
    expect(hero.languages.length).toBeGreaterThan(0)
    expect(download.sub).not.toBe(hero.languages)
  })
})

describe('[getMarketingCopy noticed and orb]', () => {
  it.each(LOCALES)('Given %s, should lift the orb eyebrow from the app and name the example month', (locale) => {
    const { hero, noticed } = getMarketingCopy(locale).site
    const app = dictionaries[locale]

    expect(hero.orb.eyebrow).toBe(app['today.held-eyebrow'])
    expect(noticed.example.evidence.toLowerCase()).toContain(EXAMPLE_MONTH[locale])
  })

  it.each(LOCALES)('Given %s, should carry three facts and never name Tides Awareness', (locale) => {
    const { noticed } = getMarketingCopy(locale).site

    expect(noticed.facts).toHaveLength(3)
    for (const value of collectStrings(noticed)) expect(value, value).not.toMatch(/awareness/i)
  })

  it.each(LOCALES)('Given %s, should keep sky words out of the meta, the social card and the orb copy', (locale) => {
    const copy = getMarketingCopy(locale)

    for (const value of collectStrings([copy.meta, copy.og, copy.site.hero])) {
      expect(value, value).not.toMatch(SKY_AND_ASTROLOGY_WORDS)
    }
  })
})
