import { describe, expect, it } from 'vitest'
import { AI_SURFACE_FAMILIES, SURFACE_EFFORT, SURFACE_FAMILY, isAiSurface } from './effort'

describe('[ai effort and family]', () => {
  it('Given every surface with an effort, should give it one of the six families', () => {
    expect(Object.keys(SURFACE_FAMILY).sort()).toEqual(Object.keys(SURFACE_EFFORT).sort())
    expect(new Set(Object.values(SURFACE_FAMILY))).toEqual(new Set(AI_SURFACE_FAMILIES))
  })

  it('Given the daily insight family, should hold both post-entry paths and nothing else', () => {
    const daily = Object.entries(SURFACE_FAMILY)
      .filter(([, family]) => family === 'daily-insight')
      .map(([surface]) => surface)
      .sort()
    expect(daily).toEqual(['insight-daily', 'mindset'])
  })

  it('Given the reply family, should run turn 1 at reply and the turn-2 answer at deep', () => {
    expect(SURFACE_FAMILY['entry-reply']).toBe('reply')
    expect(SURFACE_FAMILY['entry-reply-answer']).toBe('reply')
    expect(SURFACE_EFFORT['entry-reply']).toBe('reply')
    expect(SURFACE_EFFORT['entry-reply-answer']).toBe('deep')
    expect(isAiSurface('entry-reply-answer')).toBe(true)
  })

  it('Given the daily reading, should be the only surface on the reading effort', () => {
    const onReading = Object.entries(SURFACE_EFFORT)
      .filter(([, effort]) => effort === 'reading')
      .map(([surface]) => surface)
    expect(onReading).toEqual(['insight-daily'])
    expect(SURFACE_EFFORT.mindset).toBe('standard')
  })

  it('Given the reply verifier, should be a reply-family surface on its own verify effort', () => {
    expect(SURFACE_FAMILY['entry-reply-verify']).toBe('reply')
    expect(SURFACE_EFFORT['entry-reply-verify']).toBe('verify')
    expect(isAiSurface('entry-reply-verify')).toBe(true)
  })

  it('Given a stored surface name, should recognise only the known surfaces', () => {
    expect(isAiSurface('horoscope')).toBe(true)
    expect(isAiSurface('toString')).toBe(false)
    expect(isAiSurface('retired-surface')).toBe(false)
  })
})
