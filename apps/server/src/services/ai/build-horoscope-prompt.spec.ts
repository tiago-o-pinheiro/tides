import { describe, expect, it } from 'vitest'
import type { WeeklyHoroscopeDigest } from '@tides/insights'
import {
  buildHoroscopePrompt,
  buildHoroscopeSystemMessage,
} from './build-horoscope-prompt'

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

describe('[buildHoroscopeSystemMessage]', () => {
  it('Given the English full tier, should match the reference register', () => {
    expect(buildHoroscopeSystemMessage('en', 'full')).toMatchSnapshot()
  })
})

describe('[buildHoroscopePrompt]', () => {
  it('Given a full-tier digest, should serialize the digest compactly', () => {
    expect(buildHoroscopePrompt(fullDigest, 'en')).toMatchSnapshot()
  })
})
