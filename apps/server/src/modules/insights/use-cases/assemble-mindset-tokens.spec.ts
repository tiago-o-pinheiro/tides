import { describe, it, expect } from 'vitest'
import {
  assembleMindsetTokens,
  type AssembleMindsetTokensInput,
  type MindsetTokenUserContext,
} from './assemble-mindset-tokens'
import { mindsetTierFor } from './_mindset-prompt'

const noBirth: MindsetTokenUserContext = {
  natalChart: null,
  birthDate: null,
  birthTime: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
}

const fullBirth: MindsetTokenUserContext = {
  natalChart: { housesReliable: true, tier: 'full' },
  birthDate: new Date('1990-06-15T00:00:00Z'),
  birthTime: '14:30',
  birthPlaceLat: 41.39,
  birthPlaceLng: 2.16,
}

const base: AssembleMindsetTokensInput = {
  locale: 'en',
  timeOfDay: 'morning',
  tier: 'half',
  mood: { descriptor: 'tender', intensity: 2 },
  weather: 'warm and clear',
  astroSnapshot: { positions: { moon: { sign: 'Cancer', degree: 12 }, sun: { sign: 'Leo', degree: 3 } } },
  moonPhase: { phase: 'full', illumination: 0.99 },
  user: noBirth,
  astrologyEnabled: true,
}

describe('[assembleMindsetTokens]', () => {
  it('Given a transit snapshot with capitalized signs, should lowercase to the moon-sign spine', () => {
    const tokens = assembleMindsetTokens(base)
    expect(tokens.moonTheme).toBe('feelings and the need for care')
    expect(tokens.lead).toBe('moonSign')
    expect(tokens.phaseTone).toBe('a moment of clarity')
  })

  it('Given no astro at all, should return the mood + time floor', () => {
    const tokens = assembleMindsetTokens({ ...base, astroSnapshot: null, moonPhase: null })
    expect(tokens.moonTheme).toBeNull()
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.phaseTone).toBeNull()
    expect(tokens.moodWord).toBe('tender')
  })

  it('Given full tier but no usable natal chart, should fall back to moonSign (no house)', () => {
    const tokens = assembleMindsetTokens({ ...base, tier: 'full' })
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.lead).toBe('moonSign')
  })

  it('Given an unparseable moon phase, should still carry the moon sign', () => {
    const tokens = assembleMindsetTokens({ ...base, moonPhase: { phase: 'gibbous-ish' } })
    expect(tokens.phaseTone).toBeNull()
    expect(tokens.moonTheme).toBe('feelings and the need for care')
  })

  it('Given a non-location entry, should pass weather null through', () => {
    const tokens = assembleMindsetTokens({ ...base, weather: null })
    expect(tokens.weather).toBeNull()
  })
})

describe('[assembleMindsetTokens premium house gate]', () => {
  it('Given full birth data but a non-premium user, should withhold house depth (no lifeArea, lead not house)', () => {
    const tier = mindsetTierFor(fullBirth, false)
    expect(tier).toBe('half')

    const tokens = assembleMindsetTokens({ ...base, tier, user: fullBirth })
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.lead).not.toBe('house')
  })

  it('Given full birth data and a premium user, should inject house depth (lifeArea set, lead house)', () => {
    const tier = mindsetTierFor(fullBirth, true)
    expect(tier).toBe('full')

    const tokens = assembleMindsetTokens({ ...base, tier, user: fullBirth })
    expect(tokens.lifeArea).not.toBeNull()
    expect(tokens.lead).toBe('house')
  })
})

describe('[assembleMindsetTokens astrologyEnabled gate]', () => {
  it('Given the layer off, should drop sign-derived tokens but keep phaseTone', () => {
    const tier = mindsetTierFor(fullBirth, true)
    const tokens = assembleMindsetTokens({
      ...base,
      tier,
      user: fullBirth,
      astrologyEnabled: false,
    })
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.moonTheme).toBeNull()
    expect(tokens.moonTexture).toBeNull()
    expect(tokens.lead).toBeNull()
    expect(tokens.phaseTone).toBe('a moment of clarity')
  })

  it('Given the layer on, should keep sign-derived tokens', () => {
    const tokens = assembleMindsetTokens({ ...base, astrologyEnabled: true })
    expect(tokens.moonTheme).not.toBeNull()
    expect(tokens.lead).toBe('moonSign')
  })
})
