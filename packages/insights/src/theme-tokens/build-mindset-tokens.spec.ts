import { describe, it, expect } from 'vitest'
import { buildMindsetTokens, type BuildMindsetTokensInput } from './build-mindset-tokens'
import type { MindsetSky } from './types'

const baseInput: BuildMindsetTokensInput = {
  locale: 'en',
  timeOfDay: 'morning',
  mood: { descriptor: 'restless', intensity: 3 },
  sky: null,
  tier: 'half',
  weather: null,
}

const fullSky: MindsetSky = {
  moonSign: 'cancer',
  sunSign: 'leo',
  phase: 'full',
  moonNatalHouse: 4,
  cuspUncertain: false,
}

describe('[buildMindsetTokens]', () => {
  it('Given no sky, should return mood + time floor with no astro lens', () => {
    const tokens = buildMindsetTokens(baseInput)
    expect(tokens.moodWord).toBe('restless')
    expect(tokens.moodIntensity).toBe(3)
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.moonTheme).toBeNull()
    expect(tokens.phaseTone).toBeNull()
    expect(tokens.lead).toBeNull()
  })

  it('Given full tier with natal house, should lead with houseArea and keep phaseTone as modifier', () => {
    const tokens = buildMindsetTokens({ ...baseInput, tier: 'full', sky: fullSky })
    expect(tokens.lead).toBe('house')
    expect(tokens.lifeArea).toContain('home')
    expect(tokens.phaseTone).toContain('clarity')
    expect(tokens.moonTheme).toContain('feelings')
  })

  it('Given non-full tier with moon sign, should lead with moonSign and drop houseArea', () => {
    const tokens = buildMindsetTokens({ ...baseInput, tier: 'half', sky: fullSky })
    expect(tokens.lead).toBe('moonSign')
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.moonTheme).toContain('feelings')
  })

  it('Given full tier but no natal house, should fall back to moonSign lens', () => {
    const sky: MindsetSky = { ...fullSky, moonNatalHouse: null }
    const tokens = buildMindsetTokens({ ...baseInput, tier: 'full', sky })
    expect(tokens.lead).toBe('moonSign')
    expect(tokens.lifeArea).toBeNull()
    expect(tokens.moonTheme).toContain('feelings')
  })

  it('Given no moon but a sun sign, should use seasonTone as the moon-slot spine', () => {
    const sky: MindsetSky = {
      moonSign: null,
      sunSign: 'aries',
      phase: 'new',
      moonNatalHouse: null,
      cuspUncertain: false,
    }
    const tokens = buildMindsetTokens({ ...baseInput, sky })
    expect(tokens.lead).toBe('moonSign')
    expect(tokens.moonTheme).toContain('urge to act')
    expect(tokens.phaseTone).toContain('beginning')
  })

  it('Given location weather, should carry weather; given none, should be null', () => {
    const withWeather = buildMindsetTokens({ ...baseInput, weather: 'warm and clear' })
    expect(withWeather.weather).toBe('warm and clear')
    const without = buildMindsetTokens(baseInput)
    expect(without.weather).toBeNull()
  })

  it('Given cusp-uncertain moon, should propagate the flag', () => {
    const sky: MindsetSky = { ...fullSky, cuspUncertain: true }
    const tokens = buildMindsetTokens({ ...baseInput, sky })
    expect(tokens.cuspUncertain).toBe(true)
  })
})
