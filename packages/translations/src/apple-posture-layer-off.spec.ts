import { describe, expect, it } from 'vitest'
import { dictionaries, type SupportedLocale } from './translator'

const locales: readonly SupportedLocale[] = ['en', 'es', 'pt-br']

describe('[translations] astrology-off premium copy', () => {
  it.each(locales)('%s uses a distinct, non-natal promise and welcome line', (locale) => {
    const lines = dictionaries[locale]
    const promise = lines['paywall.promise.layerOff']
    const welcome = lines['today.trial-welcome.depth-sky.layerOff']

    expect(promise).not.toBe(lines['paywall.promise'])
    expect(welcome).not.toBe(lines['today.trial-welcome.depth-sky'])
    expect(`${promise} ${welcome}`).not.toMatch(/astrolog|horoscop|horóscop|birth chart|carta natal|mapa natal/i)
    expect(promise.length).toBeGreaterThan(20)
    expect(welcome.length).toBeGreaterThan(20)
  })
})
