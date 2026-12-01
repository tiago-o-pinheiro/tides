import { describe, it, expect } from 'vitest'
import {
  compareAspects,
  findExactSkyAspectsInWindow,
  selectDominantSkyAspect,
  type ExactSkyAspect,
} from './sky-aspect'
import { civilDayWindow } from './local-civil-day'

const windowFor = (dayKey: string) => civilDayWindow(dayKey, 'UTC')

describe('[findExactSkyAspectsInWindow]', () => {
  it('Given the 2024-02-22 Mars–Venus conjunction, should find a meeting aspect with the slower planet first', () => {
    const w = windowFor('2024-02-22')
    const aspects = findExactSkyAspectsInWindow(w.start, w.end)
    const conj = aspects.find((a) => a.aspect === 'conjunction')
    expect(conj).toBeDefined()
    expect(conj?.planetA).toBe('mars')
    expect(conj?.planetB).toBe('venus')
    expect(conj?.aspectFamily).toBe('meeting')
  })

  it('Given the 2024-02-28 Mercury–Sun conjunction, should order Mercury before the Sun (slowest first)', () => {
    const w = windowFor('2024-02-28')
    const dominant = selectDominantSkyAspect(w.start, w.end)
    expect(dominant?.aspect).toBe('conjunction')
    expect(dominant?.planetA).toBe('mercury')
    expect(dominant?.planetB).toBe('sun')
  })

  it('Given a window with no exact inner-planet aspect, should return an empty list', () => {
    const w = windowFor('2024-01-15')
    expect(findExactSkyAspectsInWindow(w.start, w.end)).toHaveLength(0)
  })

  it('Given an inverted window (end before start), should return empty', () => {
    const w = windowFor('2024-02-22')
    expect(findExactSkyAspectsInWindow(w.end, w.start)).toHaveLength(0)
  })

  it('The Moon is never a party to a sky aspect', () => {
    const w = windowFor('2024-02-22')
    const aspects = findExactSkyAspectsInWindow(w.start, w.end)
    for (const a of aspects) {
      expect(a.planetA).not.toBe('moon')
      expect(a.planetB).not.toBe('moon')
    }
  })
})

describe('[compareAspects]', () => {
  const at = new Date('2024-01-01T00:00:00Z')
  const marsVenusTrine: ExactSkyAspect = {
    instant: at,
    planetA: 'mars',
    planetB: 'venus',
    aspect: 'trine',
    aspectFamily: 'flow',
  }
  const marsMercuryConjunction: ExactSkyAspect = {
    instant: at,
    planetA: 'mars',
    planetB: 'mercury',
    aspect: 'conjunction',
    aspectFamily: 'meeting',
  }

  it('Given a same-day Mars–Venus trine and Mars–Mercury conjunction (equal max-slowness), should prefer the conjunction by aspect precedence', () => {
    const winner = [marsVenusTrine, marsMercuryConjunction].sort(compareAspects)[0]
    expect(winner).toBe(marsMercuryConjunction)
  })

  it('Given the same pair in reversed input order, should still prefer the conjunction', () => {
    const winner = [marsMercuryConjunction, marsVenusTrine].sort(compareAspects)[0]
    expect(winner).toBe(marsMercuryConjunction)
  })
})
