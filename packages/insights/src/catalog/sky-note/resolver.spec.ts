import { describe, expect, it } from 'vitest'
import type { SkyNoteSelection } from '@tides/astro'
import { epochDayFromDayKey } from '@tides/astro'
import { resolveAnticipation, resolveSkyNote } from './resolver'

const selection = (overrides: Partial<SkyNoteSelection>): SkyNoteSelection => ({
  dayKey: '2026-01-01',
  family: 'moon-passage',
  eventKey: 'moon-passage:test@2026-01-01',
  variantIndex: 0,
  variables: {},
  glyphs: {},
  ...overrides,
})

describe('[resolveSkyNote] golden cases', () => {
  it('Given a Capricorn waxing moon-passage at variantIndex 0, should render the exact EN line', () => {
    const out = resolveSkyNote(
      selection({
        family: 'moon-passage',
        variantIndex: 0,
        variables: { sign: 'Capricorn', tide: 'waxing' },
      }),
      'en',
    )
    expect(out).toBe('The moon is waxing in Capricorn.')
  })

  it('Given a Cancer moon-ingress day-of at variantIndex 0, should render the exact EN line', () => {
    const out = resolveSkyNote(
      selection({
        family: 'moon-ingress',
        variantIndex: 0,
        variables: { sign: 'Cancer' },
      }),
      'en',
    )
    expect(out).toBe('The moon enters Cancer today.')
  })

  it('Given a first-quarter moon in Leo at variantIndex 0, should interpolate ${moonSign} in ES', () => {
    const out = resolveSkyNote(
      selection({
        family: 'quarter-moon',
        variantIndex: 0,
        variables: { quarter: 'first', moonSign: 'Leo' },
      }),
      'es',
    )
    expect(out).toBe('Hoy es cuarto creciente y la luna está en Leo.')
  })

  it('Given a plain new-moon lunation in Taurus at variantIndex 2, should interpolate ${moonSign} in EN', () => {
    const out = resolveSkyNote(
      selection({
        family: 'lunation',
        variantIndex: 2,
        variables: { event: 'new', moonSign: 'Taurus', isEclipse: 'false' },
      }),
      'en',
    )
    expect(out).toBe('Today the moon begins a new cycle in Taurus.')
  })


  it('Given a Libra sun-ingress day-of, should render the exact per-sign EN line (no interpolation)', () => {
    const out = resolveSkyNote(
      selection({
        family: 'sun-ingress',
        variantIndex: 0,
        variables: { sign: 'Libra' },
      }),
      'en',
    )
    expect(out).toBe('The sun enters Libra today.')
  })

  it('Given a Venus ingress into Pisces at variantIndex 1, should interpolate ${sign} in PT-BR', () => {
    const out = resolveSkyNote(
      selection({
        family: 'inner-planet-ingress',
        variantIndex: 1,
        variables: { planet: 'venus', sign: 'Pisces' },
      }),
      'pt-br',
    )
    expect(out).toBe('Vênus passa para Peixes hoje.')
  })


  it('Given a Mercury-Venus flow sky-aspect at variantIndex 1, should interpolate bare planet names in EN', () => {
    const out = resolveSkyNote(
      selection({
        family: 'sky-aspect',
        variantIndex: 1,
        variables: { planetA: 'mercury', planetB: 'venus', aspectFamily: 'flow' },
      }),
      'en',
    )
    expect(out).toBe('Mercury and Venus form a harmonious angle today.')
  })

  it('Given a Sun-Mercury meeting sky-aspect (reduced pool, variantIndex 0), should render the sun mid-sentence form in ES', () => {
    const out = resolveSkyNote(
      selection({
        family: 'sky-aspect',
        variantIndex: 0,
        variables: { planetA: 'sun', planetB: 'mercury', aspectFamily: 'meeting' },
      }),
      'es',
    )
    expect(out).toBe('Hoy el sol y Mercurio se encuentran en el cielo.')
  })

  it('Given a Sun-Mercury meeting sky-aspect (reduced pool, variantIndex 2), should render the sun mid-sentence form in PT-BR', () => {
    const out = resolveSkyNote(
      selection({
        family: 'sky-aspect',
        variantIndex: 2,
        variables: { planetA: 'sun', planetB: 'mercury', aspectFamily: 'meeting' },
      }),
      'pt-br',
    )
    expect(out).toBe('Hoje o sol e Mercúrio se alinham no zodíaco.')
  })
})

describe('[resolveAnticipation] golden cases', () => {
  it('Given a moon-ingress anticipation into Gemini, should pick the day-derived variant and interpolate ${sign} in EN', () => {
    const dayKey = '2026-03-10'
    const sel = selection({
      dayKey,
      family: 'moon-ingress',
      variantIndex: 0,
      variables: { sign: 'Gemini' },
    })
    const out = resolveAnticipation(sel, 'en')
    const rotation = epochDayFromDayKey(dayKey) + 5
    const expectedIndex = ((rotation % 3) + 3) % 3
    const expected = [
      'The moon enters Gemini tomorrow.',
      'Tomorrow the moon moves into Gemini.',
      'The moon moves into Gemini tomorrow.',
    ][expectedIndex]
    expect(out).toBe(expected)
  })

  it('Given a lunation anticipation (new moon in Aquarius), should never use the eclipse register and should interpolate ${moonSign} in EN', () => {
    const out = resolveAnticipation(
      selection({
        dayKey: '2026-03-10',
        family: 'lunation',
        variables: { event: 'new', moonSign: 'Aquarius', isEclipse: 'false' },
      }),
      'en',
    )
    expect(out).not.toContain('eclipse')
    expect(out).toMatch(/Aquarius/)
  })

  it('Given two consecutive anticipation dayKeys for the same family, should never repeat the same rendered line', () => {
    const first = resolveAnticipation(
      selection({ dayKey: '2026-05-01', family: 'moon-ingress', variables: { sign: 'Virgo' } }),
      'en',
    )
    const second = resolveAnticipation(
      selection({ dayKey: '2026-05-02', family: 'moon-ingress', variables: { sign: 'Virgo' } }),
      'en',
    )
    expect(first).not.toBe(second)
  })

  it.each(['quarter-moon', 'mercury-station', 'sky-aspect', 'moon-passage'] as const)(
    'Given the %s family, which never anticipates, should return null',
    (family) => {
      expect(resolveAnticipation(selection({ family }), 'en')).toBeNull()
    },
  )
})

describe('[resolveSkyNote] signFree parameter', () => {
  it('Given signFree omitted, should default to false and behave exactly as before', () => {
    const sel = selection({
      family: 'lunation',
      variantIndex: 0,
      variables: { event: 'new', moonSign: 'Taurus', isEclipse: 'false' },
    })
    expect(resolveSkyNote(sel, 'en')).toBe(resolveSkyNote(sel, 'en', false))
  })

  it('Given a lunation with signFree true, should render sign-free EN prose with no sign name', () => {
    const out = resolveSkyNote(
      selection({
        family: 'lunation',
        variantIndex: 0,
        variables: { event: 'new', moonSign: 'Taurus', isEclipse: 'false' },
      }),
      'en',
      true,
    )
    expect(out).toBe('Today is a new moon.')
    expect(out).not.toMatch(/Taurus/)
  })

  it('Given a lunation eclipse with signFree true, should still render the sign-free eclipse copy unchanged (eclipses stay core)', () => {
    const out = resolveSkyNote(
      selection({
        family: 'lunation',
        variantIndex: 1,
        variables: { event: 'full', moonSign: 'Scorpio', isEclipse: 'true' },
      }),
      'es',
      true,
    )
    expect(out).toBe('Hoy hay un eclipse lunar durante la luna llena.')
  })

  it('Given a quarter-moon with signFree true, should render sign-free ES prose with no sign name', () => {
    const out = resolveSkyNote(
      selection({
        family: 'quarter-moon',
        variantIndex: 0,
        variables: { quarter: 'first', moonSign: 'Leo' },
      }),
      'es',
      true,
    )
    expect(out).toBe('Hoy es cuarto creciente; se acerca la luna llena.')
    expect(out).not.toMatch(/Leo/)
  })

  it('Given a non-lunation, non-quarter-moon family, should ignore signFree entirely', () => {
    const sel = selection({
      family: 'moon-ingress',
      variantIndex: 0,
      variables: { sign: 'Cancer' },
    })
    expect(resolveSkyNote(sel, 'en', true)).toBe(resolveSkyNote(sel, 'en', false))
  })
})

describe('[resolveAnticipation] signFree parameter', () => {
  it('Given a lunation anticipation with signFree true, should render sign-free prose with no sign name', () => {
    const out = resolveAnticipation(
      selection({
        dayKey: '2026-03-10',
        family: 'lunation',
        variables: { event: 'new', moonSign: 'Aquarius', isEclipse: 'false' },
      }),
      'en',
      true,
    )
    expect(out).not.toBeNull()
    expect(out).not.toMatch(/Aquarius/)
  })

  it('Given a moon-ingress anticipation (a layer family with no sign-free pool), should ignore signFree and behave unchanged', () => {
    const sel = selection({
      dayKey: '2026-03-10',
      family: 'moon-ingress',
      variantIndex: 0,
      variables: { sign: 'Gemini' },
    })
    expect(resolveAnticipation(sel, 'en', true)).toBe(resolveAnticipation(sel, 'en', false))
  })
})
