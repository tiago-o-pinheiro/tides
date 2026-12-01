import { describe, it, expect } from 'vitest'
import { canonicalMoodLabel } from './_admin-helpers'

describe('[canonicalMoodLabel] cross-locale folding', () => {
  it('Given the same mood in supported and historical wording, should fold all to the canonical English label', () => {
    expect(canonicalMoodLabel('inquieto')).toBe('restless')
    expect(canonicalMoodLabel('inquiet')).toBe('restless')
    expect(canonicalMoodLabel('restless')).toBe('restless')
    expect(canonicalMoodLabel('a mil')).toBe('restless')
  })

  it('Given mixed casing and surrounding whitespace, should normalize before matching', () => {
    expect(canonicalMoodLabel('  Inquiet  ')).toBe('restless')
    expect(canonicalMoodLabel('EN CALMA')).toBe('at ease')
  })

  it('Given a free-text / legacy descriptor, should fall back to the trimmed raw string', () => {
    expect(canonicalMoodLabel('  thunderstruck  ')).toBe('thunderstruck')
  })

  it('Given counts summed by label, should collapse inquieto/inquiet/restless into one row', () => {
    const stored = ['inquieto', 'inquiet', 'restless', 'restless', 'thunderstruck']
    const counts = new Map<string, number>()
    for (const descriptor of stored) {
      const label = canonicalMoodLabel(descriptor)
      counts.set(label, (counts.get(label) ?? 0) + 1)
    }
    expect(counts.get('restless')).toBe(4)
    expect(counts.get('thunderstruck')).toBe(1)
    expect(counts.size).toBe(2)
  })
})

describe('[canonicalMoodLabel] retired-word legacy aliases', () => {
  it('Given retired foggy/serene/adrift words, should fold to the nearest current canonical', () => {
    expect(canonicalMoodLabel('foggy')).toBe('okay')
    expect(canonicalMoodLabel('nublado')).toBe('okay')
    expect(canonicalMoodLabel('serene')).toBe('at ease')
    expect(canonicalMoodLabel('sereno')).toBe('at ease')
    expect(canonicalMoodLabel('serè')).toBe('at ease')
    expect(canonicalMoodLabel('adrift')).toBe('sad')
    expect(canonicalMoodLabel('a la deriva')).toBe('sad')
    expect(canonicalMoodLabel('à deriva')).toBe('sad')
  })

  it('Given the retired interim happy→sad words, should fold to the nearest current canonical', () => {
    expect(canonicalMoodLabel('light')).toBe('at ease')
    expect(canonicalMoodLabel('calm')).toBe('okay')
    expect(canonicalMoodLabel('low')).toBe('sad')
    expect(canonicalMoodLabel('apagado')).toBe('sad')
  })

  it('Given the English "at ease", should fold to the current at-ease canonical', () => {
    expect(canonicalMoodLabel('at ease')).toBe('at ease')
  })

  it('Given a current word that also appears in the alias list, current translation wins', () => {
    expect(canonicalMoodLabel('inquieto')).toBe('restless')
    expect(canonicalMoodLabel('tranquilo')).toBe('okay')
  })
})
