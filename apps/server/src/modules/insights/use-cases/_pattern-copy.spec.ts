import { describe, it, expect } from 'vitest'
import type { PatternVerdict } from '@tides/patterns'
import { applySignInterpolation, localizedSignName, patternVerdictFromContext } from './_pattern-copy'

describe('[localizedSignName]', () => {
  it('Given a capitalized sign and a non-English locale, should return the localized name', () => {
    expect(localizedSignName('Taurus', 'es')).toBe('Tauro')
  })

  it('Given an unrecognized sign string, should return it unchanged', () => {
    expect(localizedSignName('Ophiuchus', 'es')).toBe('Ophiuchus')
  })
})

describe('[applySignInterpolation]', () => {
  const verdict: PatternVerdict = {
    templateId: 'pattern-moon-sign',
    eventKey: 'moon-sign:higher:same-day',
    variable: 'moon-sign',
    direction: 'higher',
    lagFrame: 'same-day',
    moodTarget: 'intensity',
    contextJson: {
      schemaKind: 'pattern-audit',
      manifestVersion: 1,
      p: 0.01,
      q: 0.02,
      n: 70,
      windowDays: 120,
      halfSplit: { a: 0.4, b: 0.44 },
      coverage: 0.8,
      templateId: 'pattern-moon-sign',
      variable: 'moon-sign',
      direction: 'higher',
      lagFrame: 'same-day',
      requiredTier: 'astro',
    },
    priority: 0.1,
    detail: 'Aries',
  }

  it('Given a pattern-moon-sign verdict with a detail sign, should interpolate ${sign} in both title and body', () => {
    const result = applySignInterpolation(
      { title: 'Under ${sign}', body: 'Days lean heavier under ${sign}.' },
      verdict,
      'es',
    )
    expect(result).toEqual({ title: 'Under Aries', body: 'Days lean heavier under Aries.' })
  })

  it('Given a non-moon-sign verdict, should leave the copy unchanged', () => {
    const { detail: _detail, ...rest } = verdict
    const nonSignVerdict: PatternVerdict = { ...rest, templateId: 'pattern-warmth' }
    const copy = { title: 'Warmer days', body: 'On warmer days...' }
    expect(applySignInterpolation(copy, nonSignVerdict, 'es')).toEqual(copy)
  })

  it('Given a pattern-moon-sign verdict with no detail, should return null rather than leak the literal placeholder', () => {
    const { detail: _detail, ...verdictWithoutDetail } = verdict
    const result = applySignInterpolation(
      { title: 'Under ${sign}', body: 'Days lean heavier under ${sign}.' },
      verdictWithoutDetail,
      'es',
    )
    expect(result).toBeNull()
  })
})

describe('[patternVerdictFromContext]', () => {
  it('Given a well-formed persisted pattern audit envelope, should reconstruct a usable verdict', () => {
    const raw = {
      schemaKind: 'pattern-audit',
      manifestVersion: 1,
      rho: 0.42,
      p: 0.01,
      q: 0.02,
      n: 70,
      windowDays: 120,
      halfSplit: { a: 0.4, b: 0.44 },
      coverage: 0.8,
      templateId: 'pattern-warmth',
      variable: 'temperatureC',
      direction: 'higher',
      lagFrame: 'same-day',
      requiredTier: 'core',
      eventKey: 'temperatureC:higher:same-day',
    }

    const verdict = patternVerdictFromContext(raw)

    expect(verdict).not.toBeNull()
    expect(verdict?.templateId).toBe('pattern-warmth')
    expect(verdict?.eventKey).toBe('temperatureC:higher:same-day')
    expect(verdict?.direction).toBe('higher')
    expect(verdict?.lagFrame).toBe('same-day')
    expect(verdict?.detail).toBeUndefined()
  })

  it('Given contextJson missing a required field (eventKey), should return null rather than fabricate one', () => {
    const raw = {
      templateId: 'pattern-warmth',
      variable: 'temperatureC',
      direction: 'higher',
      lagFrame: 'same-day',
    }

    expect(patternVerdictFromContext(raw)).toBeNull()
  })

  it('Given null contextJson, should return null', () => {
    expect(patternVerdictFromContext(null)).toBeNull()
  })
})
