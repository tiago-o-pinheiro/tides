import { describe, expect, it } from 'vitest'
import { getPatternCopy, interpolateSign } from './get-pattern-copy'
import type { PatternDirection, PatternVerdict } from './types'

const verdict = (
  templateId: string,
  direction: PatternDirection,
  detail?: string,
): PatternVerdict => ({
  templateId,
  eventKey: `${templateId.replace('pattern-', '')}:${direction}:same-day`,
  variable: templateId.replace('pattern-', ''),
  direction,
  lagFrame: 'same-day',
  moodTarget: 'intensity',
  contextJson: {
    schemaKind: 'pattern-audit',
    manifestVersion: 1,
    p: 0.01,
    q: 0.02,
    n: 90,
    windowDays: 120,
    halfSplit: { a: 0.5, b: 0.5 },
    coverage: 1,
    templateId,
    variable: templateId.replace('pattern-', ''),
    direction,
    lagFrame: 'same-day',
    requiredTier: 'core',
  },
  priority: 0.5,
  ...(detail !== undefined ? { detail } : {}),
})

describe('[getPatternCopy]', () => {
  it('Given a direction-variant verdict, should return the leaf for the requested language', () => {
    const copy = getPatternCopy(verdict('pattern-warmth', 'higher'), 'es')
    expect(copy).toEqual({
      title: 'más intensidad con el calor',
      body: 'Puede que lo que sientes sea más intenso en los días más cálidos.',
    })
  })

  it('Given a moon-phase verdict, should key the variant on the peak bucket detail', () => {
    const copy = getPatternCopy(verdict('pattern-moon-phase', 'higher', 'waning'), 'es')
    expect(copy!.title).toBe('más intensidad mientras la luna mengua')
    expect(copy!.body).toContain('mientras la luna mengua')
  })

  it('Given a moon-phase verdict without detail, should return undefined', () => {
    expect(getPatternCopy(verdict('pattern-moon-phase', 'higher'), 'en')).toBeUndefined()
  })

  it('Given a weather-kind verdict, should key the variant on cell and direction', () => {
    const copy = getPatternCopy(verdict('pattern-weather-kind', 'lower', 'rain'), 'pt-br')
    expect(copy!.title).toBe('menos intensidade nos dias de chuva')
  })

  it('Given a weather-kind verdict for an unvetted cell, should return undefined', () => {
    expect(getPatternCopy(verdict('pattern-weather-kind', 'higher', 'snow'), 'en')).toBeUndefined()
    expect(getPatternCopy(verdict('pattern-weather-kind', 'higher'), 'en')).toBeUndefined()
  })

  it('Given a moon-sign verdict, should return strings still containing the verbatim placeholder', () => {
    const copy = getPatternCopy(verdict('pattern-moon-sign', 'higher'), 'en')
    expect(copy!.title).toContain('${sign}')
    expect(copy!.body).toContain('${sign}')
  })

  it('Given the unvetted pattern-pressure, should return undefined in every language', () => {
    for (const lang of ['en', 'es',  'pt-br'] as const) {
      expect(getPatternCopy(verdict('pattern-pressure', 'higher'), lang)).toBeUndefined()
      expect(getPatternCopy(verdict('pattern-pressure', 'lower'), lang)).toBeUndefined()
    }
  })

  it('Given an unknown templateId, should return undefined', () => {
    expect(getPatternCopy(verdict('pattern-unknown', 'higher'), 'en')).toBeUndefined()
  })
})

describe('[interpolateSign]', () => {
  it('Given copy with placeholders, should replace every occurrence', () => {
    expect(interpolateSign('la luna por ${sign}, y ${sign} de nuevo', 'Escorpio')).toBe(
      'la luna por Escorpio, y Escorpio de nuevo',
    )
  })

  it('Given copy without placeholders, should return it unchanged', () => {
    expect(interpolateSign('under the full moon', 'Aries')).toBe('under the full moon')
  })
})
