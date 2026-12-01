import { describe, expect, it } from 'vitest'
import { epochDayToDayKey, dayKeyToEpochDay } from '../local-day'
import { selectResting, type CadencePolicy, type OpportunityShow } from './select-resting'

const POLICY: CadencePolicy = {
  echoesCard: { showsBeforeRest: 3, restDays: 14 },
}

const BASE = dayKeyToEpochDay('2026-09-01')
const day = (offset: number): string => epochDayToDayKey(BASE + offset)

const echo = (key: string, offset: number): OpportunityShow => ({ key, type: 'echoes_card', localDay: day(offset) })

const echoesResting = (history: readonly OpportunityShow[], asOfOffset: number): ReadonlySet<string> =>
  selectResting({ history, asOfDay: day(asOfOffset), policy: POLICY, type: 'echoes_card' })

describe('[selectResting] echoes_card', () => {
  const threeShows = [echo('a', 0), echo('a', 1), echo('a', 2)]

  it('Given no history, should rest nothing', () => {
    expect(echoesResting([], 5).size).toBe(0)
  })

  it('Given two shows, should not rest', () => {
    expect(echoesResting([echo('a', 0), echo('a', 1)], 2).has('a')).toBe(false)
  })

  it('Given the third show day itself, should still be shown', () => {
    expect(echoesResting(threeShows, 2).has('a')).toBe(false)
  })

  it('Given the day after the third show, should rest', () => {
    expect(echoesResting(threeShows, 3).has('a')).toBe(true)
  })

  it('Given the last day of the rest, should still rest', () => {
    expect(echoesResting(threeShows, 2 + 14).has('a')).toBe(true)
  })

  it('Given the day after the rest, should be eligible again', () => {
    expect(echoesResting(threeShows, 2 + 14 + 1).has('a')).toBe(false)
  })

  it('Given shows on non-consecutive days, should count distinct days', () => {
    expect(echoesResting([echo('a', 0), echo('a', 4), echo('a', 9)], 10).has('a')).toBe(true)
  })

  it('Given the same day recorded twice, should count it once', () => {
    expect(echoesResting([echo('a', 0), echo('a', 0), echo('a', 1)], 2).has('a')).toBe(false)
  })

  it('Given a rest that ended, should restart the count from zero', () => {
    const afterRest = [...threeShows, echo('a', 20), echo('a', 21)]
    expect(echoesResting(afterRest, 22).has('a')).toBe(false)
    expect(echoesResting([...afterRest, echo('a', 22)], 23).has('a')).toBe(true)
  })

  it('Given a second completed round, should open a second rest window', () => {
    const twoRounds = [...threeShows, echo('a', 20), echo('a', 21), echo('a', 22)]
    expect(echoesResting(twoRounds, 30).has('a')).toBe(true)
    expect(echoesResting(twoRounds, 22 + 14 + 1).has('a')).toBe(false)
  })

  it('Given a day before the third show, should not rest from the future', () => {
    expect(echoesResting(threeShows, 1).has('a')).toBe(false)
  })

  it('Given two keys, should rest only the one that was shown three times', () => {
    const resting = echoesResting([...threeShows, echo('b', 1)], 3)
    expect([...resting]).toEqual(['a'])
  })

  it('Given shows out of order, should sort them before walking', () => {
    expect(echoesResting([echo('a', 2), echo('a', 0), echo('a', 1)], 3).has('a')).toBe(true)
  })

  it('Given shows inserted out of chronological order across a gap, should walk them oldest first', () => {
    const history = [echo('a', 10), echo('a', 0), echo('a', 1)]
    expect(echoesResting(history, 5).has('a')).toBe(false)
    expect(echoesResting(history, 20).has('a')).toBe(true)
  })

  it('Given legacy stored rows of a retired type, should ignore them', () => {
    const legacy = (offset: number) => ({ key: 'a', type: 'reading_mention', localDay: day(offset) }) as unknown as OpportunityShow
    expect(echoesResting([legacy(0), legacy(1), legacy(2)], 3).size).toBe(0)
  })

  it('Given a non-date key before real shows, should not count it as a show', () => {
    const history: OpportunityShow[] = [
      { key: 'a', type: 'echoes_card', localDay: 'nonsense' },
      echo('a', 0),
      echo('a', 1),
    ]
    expect(echoesResting(history, 2).has('a')).toBe(false)
  })

  it('Given a key that only rolls over into a real date, should not count it as a show', () => {
    const history: OpportunityShow[] = [echo('a', 0), echo('a', 1), { key: 'a', type: 'echoes_card', localDay: '2026-09-31' }]
    expect(echoesResting(history, 2).has('a')).toBe(false)
  })

  it('Given an invalid as-of day, should rest nothing', () => {
    expect(selectResting({ history: threeShows, asOfDay: 'nope', policy: POLICY, type: 'echoes_card' }).size).toBe(0)
  })

  it('Given another policy, should follow its numbers', () => {
    const policy: CadencePolicy = { ...POLICY, echoesCard: { showsBeforeRest: 2, restDays: 3 } }
    const history = [echo('a', 0), echo('a', 1)]
    const at = (offset: number) => selectResting({ history, asOfDay: day(offset), policy, type: 'echoes_card' })
    expect(at(1).has('a')).toBe(false)
    expect(at(2).has('a')).toBe(true)
    expect(at(4).has('a')).toBe(true)
    expect(at(5).has('a')).toBe(false)
  })
})
