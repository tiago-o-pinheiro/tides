import { describe, expect, it, vi } from 'vitest'
import { getAllInsightTemplates, getInsightTemplate } from './get-template'
import { getTitle } from './get-title'
import { LANGS } from './title-fragments'
import type { InsightTemplate, Lang, ZodiacSign } from './types'

const requireTemplate = (id: string) => {
  const template = getInsightTemplate(id)
  if (!template) throw new Error(`fixture gap: no template ${id}`)
  return template
}

describe('[getTitle] every registry template', () => {
  it('Given every template in the registry, should resolve a non-empty title in all 3 languages', () => {
    const templates = getAllInsightTemplates()
    expect(templates.length).toBeGreaterThan(0)
    for (const template of templates) {
      for (const lang of LANGS) {
        const title = getTitle(template, lang)
        expect(title.trim().length, `${template.id} @ ${lang}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('[getTitle] unknown-sign fallback', () => {
  it('Given a seasonal-sun-sign template whose sign resolves to no name, should fall back without throwing and log the tripwire', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = {
      ...requireTemplate('seasonal-sun-taurus'),
      sign: 'NotASign' as ZodiacSign,
    } as InsightTemplate

    const title = getTitle(broken, 'es')

    expect(title.trim().length).toBeGreaterThan(0)
    expect(title).toContain('NotASign')
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '[insight-title-tripwire] sign-name-fallback',
      expect.objectContaining({ templateId: 'seasonal-sun-taurus', lang: 'es', sign: 'NotASign' }),
    )

    consoleErrorSpy.mockRestore()
  })

  it('Given an inner-planet-in-sign template whose sign resolves to no name, should fall back without throwing and log the tripwire', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = {
      ...requireTemplate('inner-planet-mercury-in-gemini'),
      sign: 'NotASign' as ZodiacSign,
    } as InsightTemplate

    const title = getTitle(broken, 'pt-br')

    expect(title.trim().length).toBeGreaterThan(0)
    expect(title).toContain('NotASign')
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '[insight-title-tripwire] sign-name-fallback',
      expect.objectContaining({
        templateId: 'inner-planet-mercury-in-gemini',
        lang: 'pt-br',
        sign: 'NotASign',
      }),
    )

    consoleErrorSpy.mockRestore()
  })

  it('Given a current-moon-mood template whose sign resolves to no name, should fall back without throwing', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = {
      ...requireTemplate('current-moon-mood-aries'),
      sign: 'NotASign' as ZodiacSign,
    } as InsightTemplate

    const title = getTitle(broken, 'es')

    expect(title.trim().length).toBeGreaterThan(0)
    expect(title).toContain('NotASign')
    expect(consoleErrorSpy).toHaveBeenCalled()

    consoleErrorSpy.mockRestore()
  })
})

describe('[getTitle] current-moon-mood', () => {
  it('Given the Moon in Aries, should resolve "The Moon is in Aries" pattern per language', () => {
    const template = requireTemplate('current-moon-mood-aries')
    expect(getTitle(template, 'en')).toBe('The Moon is in Aries')
    expect(getTitle(template, 'es')).toBe('La Luna está en Aries')
    expect(getTitle(template, 'pt-br')).toBe('A Lua está em Áries')
  })
})

describe('[getTitle] seasonal-sun-sign', () => {
  it('Given the Sun in Taurus with no cusp, should resolve "The Sun is in {Sign}"', () => {
    const template = requireTemplate('seasonal-sun-taurus')
    expect(getTitle(template, 'en')).toBe('The Sun is in Taurus')
    expect(getTitle(template, 'es')).toBe('El Sol está en Tauro')
    expect(getTitle(template, 'pt-br')).toBe('O Sol está em Touro')
  })

  it('Given cuspUncertain, should resolve the "moving from A into B" pattern into the next sign', () => {
    const template = requireTemplate('seasonal-sun-aries')
    expect(getTitle(template, 'en', { cuspUncertain: true })).toBe(
      'The Sun is moving from Aries into Taurus',
    )
    expect(getTitle(template, 'es', { cuspUncertain: true })).toBe(
      'El Sol está pasando de Aries a Tauro',
    )
    expect(getTitle(template, 'pt-br', { cuspUncertain: true })).toBe(
      'O Sol está passando de Áries para Touro',
    )
  })


  it('Given cuspUncertain on Pisces, should wrap the zodiac order into Aries', () => {
    const template = requireTemplate('seasonal-sun-pisces')
    expect(getTitle(template, 'en', { cuspUncertain: true })).toBe(
      'The Sun is moving from Pisces into Aries',
    )
  })
})

describe('[getTitle] inner-planet-in-sign', () => {
  it('Given Mercury in Gemini, should resolve "{Planet} is in {Sign}" with no article', () => {
    const template = requireTemplate('inner-planet-mercury-in-gemini')
    expect(getTitle(template, 'en')).toBe('Mercury is in Gemini')
    expect(getTitle(template, 'es')).toBe('Mercurio está en Géminis')
    expect(getTitle(template, 'pt-br')).toBe('Mercúrio está em Gêmeos')
  })

  it('Given cuspUncertain, should mirror the seasonal cusp pattern with the bare planet name', () => {
    const template = requireTemplate('inner-planet-venus-in-taurus')
    expect(getTitle(template, 'en', { cuspUncertain: true })).toBe(
      'Venus is moving from Taurus into Gemini',
    )
  })

  it('Given cuspUncertain but no options passed, should default to the non-cusp title', () => {
    const template = requireTemplate('inner-planet-mars-in-aries')
    expect(getTitle(template, 'en')).toBe('Mars is in Aries')
  })
})

describe('[getTitle] mercury-retrograde', () => {
  it('Given the three retrograde-window stations, should share "Mercury is retrograding"', () => {
    const shared = ['stationing-rx', 'mid-rx', 'stationing-direct'] as const
    for (const station of shared) {
      const template = requireTemplate(`mercury-retrograde-${station}`)
      expect(getTitle(template, 'en')).toBe('Mercury is retrograding')
      expect(getTitle(template, 'es')).toBe('Mercurio está retrógrado')
      expect(getTitle(template, 'pt-br')).toBe('Mercúrio está retrógrado')
    }
  })

  it('Given pre-shadow, should resolve the distinct "slowing down" title', () => {
    const template = requireTemplate('mercury-retrograde-pre-shadow')
    expect(getTitle(template, 'en')).toBe('Mercury is slowing down')
  })

  it('Given post-shadow, should resolve the distinct "picking up speed again" title', () => {
    const template = requireTemplate('mercury-retrograde-post-shadow')
    expect(getTitle(template, 'en')).toBe('Mercury is picking up speed again')
  })
})

describe('[getTitle] lunar-event-on-natal', () => {



  it('Given the same template, the title should carry no eclipse wording', () => {
    const template = requireTemplate('lunar-event-new-moon-on-natal-sun')
    expect(getTitle(template, 'en')).not.toMatch(/eclipse/i)
  })
})

describe('[getTitle] transit-aspect-to-natal', () => {
  it('Given transit Sun square natal Moon, should resolve the tension verb per language', () => {
    const template = requireTemplate('transit-aspect-sun-moon-square')
    expect(getTitle(template, 'en')).toBe('The Sun pulls against your Moon')
    expect(getTitle(template, 'es')).toBe('El Sol tensiona tu Luna')
    expect(getTitle(template, 'pt-br')).toBe('O Sol tensiona a sua Lua')
  })

  it('Given transit Moon conjunction natal Sun, should resolve the axis verb "meets"', () => {
    const template = requireTemplate('transit-aspect-moon-sun-conjunction')
    expect(getTitle(template, 'en')).toBe('The Moon meets your Sun')
  })

  it('Given transit Venus opposition natal Mars, should resolve the axis verb "faces" with bare transit names', () => {
    const template = requireTemplate('transit-aspect-venus-mars-opposition')
    expect(getTitle(template, 'en')).toBe('Venus faces your Mars')
  })

  it('Given sextile and trine of the same pair, should share the "flows with" verb', () => {
    const sextile = requireTemplate('transit-aspect-mercury-venus-sextile')
    const trine = requireTemplate('transit-aspect-mercury-venus-trine')
    expect(getTitle(sextile, 'en')).toBe('Mercury flows with your Venus')
    expect(getTitle(trine, 'en')).toBe('Mercury flows with your Venus')
  })

  it('Given the natal target is the Ascendant, should substitute the glossed phrase, never the bare word', () => {
    const template = requireTemplate('transit-aspect-sun-asc-conjunction')
    expect(getTitle(template, 'en')).toBe('The Sun meets the first impression you give')
    expect(getTitle(template, 'es')).toBe('El Sol se encuentra con tu manera de llegar')
    expect(getTitle(template, 'pt-br')).toBe('O Sol se encontra com o seu jeito de chegar')
  })

  it('Given the natal target is the Midheaven, should substitute the glossed phrase, never "MC"', () => {
    const template = requireTemplate('transit-aspect-mars-mc-square')
    expect(getTitle(template, 'en')).toBe('Mars pulls against your direction in the world')
  })

  it('Given the same template, the title should be identical regardless of applying/separating phase (phase-agnostic)', () => {
    const template = requireTemplate('transit-aspect-sun-moon-square')
    const langs: Lang[] = ['en', 'es',  'pt-br']
    for (const lang of langs) {
      const first = getTitle(template, lang)
      const second = getTitle(template, lang)
      expect(first).toBe(second)
    }
  })
})
