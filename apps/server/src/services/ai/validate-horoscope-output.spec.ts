import { describe, expect, it } from 'vitest'
import type { WeeklyHoroscopeDigest } from '@tides/insights'
import { validateHoroscopeOutput } from './validate-horoscope-output'

const fullDigest: WeeklyHoroscopeDigest = {
  tier: 'full',
  weekStart: '2026-07-05T00:00:00.000Z',
  weekEnd: '2026-07-12T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [
    {
      transitPlanet: 'venus',
      natalTarget: { kind: 'planet', key: 'mercury' },
      aspectType: 'square',
      phase: 'applying',
      peaksThisWeek: true,
      exactDate: '2026-07-09T00:00:00.000Z',
      tightness: 0.4,
      house: 3,
      themeToken: 'friction-speech',
    },
    {
      transitPlanet: 'saturn',
      natalTarget: { kind: 'planet', key: 'sun' },
      aspectType: 'trine',
      phase: 'applying',
      peaksThisWeek: false,
      exactDate: null,
      tightness: 0.6,
      house: 10,
      themeToken: 'steadying-vitality',
    },
  ],
  lunation: {
    kind: 'full',
    isEclipse: true,
    sign: 'Capricorn',
    exactDate: '2026-07-10T00:00:00.000Z',
    isHeadline: true,
    hitsNatal: { target: 'moon', orb: 0.8 },
  },
  mercuryStation: { phase: 'pre-shadow' },
  cuspUncertainBodies: [],
}

const minimalDigest: WeeklyHoroscopeDigest = {
  tier: 'minimal',
  weekStart: '2026-07-05T00:00:00.000Z',
  weekEnd: '2026-07-12T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [],
  lunation: null,
  mercuryStation: null,
  cuspUncertainBodies: [],
}

describe('[validateHoroscopeOutput]', () => {
  it('Given output naming only digest-present geometry, should return ok', () => {
    const output = {
      title: 'Venus squares your Mercury',
      body: 'This week transiting Venus comes to square your natal Mercury, and some people feel a friction in everyday speech. Saturn holds a steadying trine to your natal Sun in the background. The Full Moon in Capricorn touches your natal Moon this week. Mercury is settling into its pre-shadow. What wants saying?',
    }

    const result = validateHoroscopeOutput({ output, digest: fullDigest, locale: 'en' })

    expect(result.ok).toBe(true)
    expect(result.violations).toEqual([])
  })

  it('Given output injecting an out-of-digest planet, aspect, and angle, should flag each', () => {
    const output = {
      title: 'Venus squares your Mercury',
      body: 'Transiting Venus squares your natal Mercury. Mars also swings into opposition to your Ascendant, and the whole thing lands in Aries.',
    }

    const result = validateHoroscopeOutput({ output, digest: fullDigest, locale: 'en' })

    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toContain('mars')
    expect(result.violations.join(' ')).toContain('opposition')
    expect(result.violations.join(' ')).toContain('asc')
    expect(result.violations.join(' ')).toContain('Aries')
  })

  it('Given a minimal-tier output making a genuine natal-planet possessive claim, should flag it', () => {
    const output = {
      title: 'The collective week',
      body: 'The Sun in Cancer lights the week everyone shares. Some people feel it pressing their natal Saturn, a quiet weight arriving.',
    }

    const result = validateHoroscopeOutput({ output, digest: minimalDigest, locale: 'en' })

    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toContain('minimal tier forbids natal-transit claims')
  })

  it('Given minimal-tier collective prose naming the Moon under a lunation, should NOT flag it as a natal claim', () => {
    const minimalWithLunation: WeeklyHoroscopeDigest = {
      ...minimalDigest,
      lunation: {
        kind: 'full',
        isEclipse: false,
        sign: 'Capricorn',
        exactDate: '2026-07-10T00:00:00.000Z',
        isHeadline: false,
      },
    }
    const output = {
      title: 'The collective tide',
      body: 'This is your Full Moon week — a collective tide everyone feels, nothing personal in the chart.',
    }

    const result = validateHoroscopeOutput({ output, digest: minimalWithLunation, locale: 'en' })

    expect(result.ok).toBe(true)
    expect(result.violations).toEqual([])
  })


  it('Given pt-br output naming an out-of-digest leading-accent sign (Áries), should flag it', () => {
    const output = {
      title: 'A semana',
      body: 'Vênus faz quadratura com Mercúrio, e há Áries no ar.',
    }

    const result = validateHoroscopeOutput({ output, digest: fullDigest, locale: 'pt-br' })

    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toContain('Aries')
  })

  it('Given pt-br output naming an in-digest leading-accent sign (Áries), should allow it', () => {
    const ariesDigest: WeeklyHoroscopeDigest = {
      ...minimalDigest,
      tier: 'full',
      sunSeason: { sign: 'Aries' },
    }
    const output = {
      title: 'A semana',
      body: 'O Sol entra em Áries e traz um começo novo para todos.',
    }

    const result = validateHoroscopeOutput({ output, digest: ariesDigest, locale: 'pt-br' })

    expect(result.ok).toBe(true)
    expect(result.violations).toEqual([])
  })



  it('Given output printing "Imum Coeli" even when the digest carries an IC contact, should reject it and point to the life-domain phrasing', () => {
    const icDigest: WeeklyHoroscopeDigest = {
      ...fullDigest,
      transits: [{ ...fullDigest.transits[0]!, natalTarget: { kind: 'angle', key: 'ic' } }],
      lunation: null,
      mercuryStation: null,
    }
    const output = {
      title: 'A square at the root',
      body: 'This week transiting Venus comes to square your Imum Coeli, and some people feel the ground of home stir quietly.',
    }

    const result = validateHoroscopeOutput({ output, digest: icDigest, locale: 'en' })

    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toContain('angle name "imum coeli" is never printed')
    expect(result.violations.join(' ')).toContain('your home and origins')
  })

  it('Given EN output using "rising" as ordinary prose with no angle in the digest, should return ok', () => {
    const output = {
      title: 'Venus squares your Mercury',
      body: 'This week transiting Venus comes to square your natal Mercury, and you may notice a rising warmth in the chest. Saturn holds a steadying trine to your natal Sun. The Full Moon in Capricorn touches your natal Moon this week. Mercury is settling into its pre-shadow. What wants saying?',
    }

    const result = validateHoroscopeOutput({ output, digest: fullDigest, locale: 'en' })

    expect(result.ok).toBe(true)
    expect(result.violations).toEqual([])
  })

  it('Given EN output naming a "rising sign", should reject it as an angle name', () => {
    const output = {
      title: 'Venus squares your Mercury',
      body: 'This week transiting Venus comes to square your natal Mercury, and your rising sign carries it outward.',
    }

    const result = validateHoroscopeOutput({ output, digest: fullDigest, locale: 'en' })

    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toContain('angle name "rising sign" is never printed')
  })

  it('Given output that never names the headline transit\'s aspect, should flag it', () => {
    const output = {
      title: 'Venus meets your Mercury',
      body: 'This week transiting Venus finds a connection with your natal Mercury, and some people feel a friction in everyday speech. Saturn holds a steadying trine to your natal Sun in the background. The Full Moon in Capricorn touches your natal Moon this week. Mercury is settling into its pre-shadow. What wants saying?',
    }

    const result = validateHoroscopeOutput({ output, digest: fullDigest, locale: 'en' })

    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toContain('headline transit aspect "square" is never named')
  })

  it('Given output naming the headline aspect via a locale-native synonym (ES "cuadra"), should return ok', () => {
    const esDigest: WeeklyHoroscopeDigest = { ...fullDigest, transits: [fullDigest.transits[0]!], lunation: null, mercuryStation: null }
    const output = {
      title: 'Venus y tu Mercurio',
      body: 'Esta semana Venus cuadra a tu Mercurio natal, y puede haber una fricción en cómo te expresas. ¿Qué se está pidiendo decir?',
    }

    const result = validateHoroscopeOutput({ output, digest: esDigest, locale: 'es' })

    expect(result.ok).toBe(true)
    expect(result.violations).toEqual([])
  })
})
