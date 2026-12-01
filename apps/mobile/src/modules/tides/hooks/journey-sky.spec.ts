import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { type Translation, type TranslationKey } from '@tides/translations'
import { skyFromEntry } from './journey-sky'

const t = (id: TranslationKey, replace?: Translation['replace']): string =>
  replace ? `${id}:${JSON.stringify(replace)}` : id

const entry = (
  moonPhase: NonNullable<Models.MoodEntry['moonPhase']> | null,
): Models.MoodEntry => ({
  id: 'e1',
  userId: 'u1',
  intensity: 2,
  descriptor: 'steady',
  reflection: 'note',
  capturedAt: '2026-06-02T08:00:00.000Z',
  weather: null,
  moonPhase,
  moonSign: 'Pisces',
  createdAt: '2026-06-02T08:00:00.000Z',
  updatedAt: '2026-06-02T08:00:00.000Z',
})

describe('[skyFromEntry]', () => {
  it('Given a snapshot with illumination and a young age, should carry illumination and derive waxing=true', () => {
    const sky = skyFromEntry(
      entry({ phase: 'waxingCrescent', illumination: 0.18, age: 4 }),
      t,
      true,
    )
    expect(sky.moonPhase).toBe('waxingCrescent')
    expect(sky.moonIllumination).toBe(0.18)
    expect(sky.moonWaxing).toBe(true)
    expect(sky.phaseLabel).toBe('moon.waxing-crescent')
  })

  it('Given a snapshot past the half-synodic boundary, should derive waxing=false', () => {
    const sky = skyFromEntry(
      entry({ phase: 'waningCrescent', illumination: 0.22, age: 24 }),
      t,
      true,
    )
    expect(sky.moonWaxing).toBe(false)
  })

  it('Given an older snapshot without illumination, should keep the phase label but drop the glyph data', () => {
    const sky = skyFromEntry(entry({ phase: 'full' }), t, true)
    expect(sky.phaseLabel).toBe('moon.full')
    expect(sky.moonIllumination).toBeUndefined()
    expect(sky.moonWaxing).toBeUndefined()
  })

  it('Given both a phase and a sign, should compose the combined phase-in-sign phrase', () => {
    const sky = skyFromEntry(entry({ phase: 'full' }), t, true)
    expect(sky.moonInSign).toBe(
      'journey.sky.moon-phase-in-sign:{"phase":"moon.full","sign":"astro.sign.pisces"}',
    )
  })

  it('Given a sign but no phase, should fall back to the sign-only moon-in phrase', () => {
    const sky = skyFromEntry(entry(null), t, true)
    expect(sky.moonInSign).toBe(
      'journey.sky.moon-in:{"sign":"astro.sign.pisces"}',
    )
  })

  it('Given illumination present but no age, should carry illumination and leave waxing undefined', () => {
    const sky = skyFromEntry(entry({ phase: 'full', illumination: 0.99 }), t, true)
    expect(sky.moonIllumination).toBe(0.99)
    expect(sky.moonWaxing).toBeUndefined()
  })

  it('Given no moon data, should produce no moon fields', () => {
    const sky = skyFromEntry(entry(null), t, true)
    expect(sky.phaseLabel).toBeUndefined()
    expect(sky.moonPhase).toBeUndefined()
    expect(sky.moonIllumination).toBeUndefined()
  })
})

describe('[skyFromEntry] astrologyEnabled = false (layer off)', () => {
  it('Given both a phase and a sign, should drop moonInSign entirely but keep the phase fields', () => {
    const sky = skyFromEntry(entry({ phase: 'full' }), t, false)
    expect(sky.moonInSign).toBeUndefined()
    expect(sky.phaseLabel).toBe('moon.full')
  })

  it('Given a sign but no phase, should drop moonInSign entirely', () => {
    const sky = skyFromEntry(entry(null), t, false)
    expect(sky.moonInSign).toBeUndefined()
  })

})
