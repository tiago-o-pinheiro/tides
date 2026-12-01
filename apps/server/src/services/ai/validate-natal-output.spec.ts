import { describe, expect, it } from 'vitest'
import type { NatalStorySummary } from './build-natal-prompt'
import { validateNatalOutput } from './validate-natal-output'

const summary: NatalStorySummary = {
  tier: 'full',
  sun: { sign: 'Cancer' },
  moon: { sign: 'Capricorn' },
  rising: { sign: 'Libra' },
  dominantElement: 'water',
  dominantModality: 'cardinal',
  aspects: [{ a: 'sun', b: 'moon', aspectType: 'opposition', orb: 0.2 }],
}

describe('[validateNatalOutput]', () => {
  it('Given output naming only summary placements, should pass', () => {
    const result = validateNatalOutput({
      output: {
        title: 'The tide and the mountain',
        body: 'The Sun in Cancer gives you a self that returns to what it tends. The Moon in Capricorn holds its own weather, and where the two sit in opposition you may notice both the pull to be held and the wish to hold yourself. With Libra rising you tend to arrive weighing the room.',
      },
      summary,
      locale: 'en',
    })
    expect(result.ok).toBe(true)
    expect(result.violations).toHaveLength(0)
  })

  it('Given output naming a sign not in the summary, should reject', () => {
    const result = validateNatalOutput({
      output: {
        title: 'A fiery arrival',
        body: 'The Sun in Cancer softens you, but there is Aries here too, a heat you may notice in the chest.',
      },
      summary,
      locale: 'en',
    })
    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toMatch(/aries/i)
  })

  it('Given output naming a planet not in any summary aspect, should reject', () => {
    const result = validateNatalOutput({
      output: {
        title: 'Drive',
        body: 'The Sun in Cancer meets your Mars, a push you may recognise.',
      },
      summary,
      locale: 'en',
    })
    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toMatch(/mars/i)
  })

  it('Given output names an angle absent from the summary, should reject it', () => {
    const result = validateNatalOutput({
      output: {
        title: 'How you arrive',
        body: 'The Sun in Cancer and Moon in Capricorn, and your Midheaven colours how you meet the world.',
      },
      summary: { ...summary, rising: { sign: 'Libra' } },
      locale: 'en',
    })
    expect(result.ok).toBe(false)
    expect(result.violations.join(' ')).toMatch(/midheaven|angle/i)
  })
})
