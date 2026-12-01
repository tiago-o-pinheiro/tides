import { describe, expect, it } from 'vitest'
import { dayKeyToEpochDay, epochDayToDayKey } from '../local-day'
import { assessDayWindow } from './assess-day-window'

interface Item {
  localDayKey: string
  covered: boolean
  tag?: string
}

const START = dayKeyToEpochDay('2025-01-01')
const GATES = { windowMaxDays: 30, minEntries: 10, densityMin: 0.5, coverageMin: 0.6 }
const isCovered = (item: Item): boolean => item.covered

const consecutive = (count: number, covered = true): Item[] =>
  Array.from({ length: count }, (_, index) => ({ localDayKey: epochDayToDayKey(START + index), covered }))

describe('[assessDayWindow]', () => {
  it('Given an empty list, should be dark and coverage-suppressed', () => {
    expect(assessDayWindow<Item>([], GATES, isCovered)).toEqual({
      days: [],
      spanDays: 0,
      coverage: 0,
      dark: true,
      coverageSuppressed: true,
    })
  })

  it('Given duplicate day keys, should keep the last occurrence', () => {
    const items: Item[] = [...consecutive(12), { localDayKey: epochDayToDayKey(START + 3), covered: true, tag: 'later' }]
    const { days } = assessDayWindow(items, GATES, isCovered)
    expect(days).toHaveLength(12)
    expect(days.find((item) => item.localDayKey === epochDayToDayKey(START + 3))?.tag).toBe('later')
  })

  it('Given unsorted input, should return days in ascending key order', () => {
    const { days } = assessDayWindow([...consecutive(12)].reverse(), GATES, isCovered)
    expect(days.map((item) => item.localDayKey)).toEqual(consecutive(12).map((item) => item.localDayKey))
  })

  it('Given more days than the window, should keep only the trailing window', () => {
    const { days, spanDays } = assessDayWindow(consecutive(45), GATES, isCovered)
    expect(days).toHaveLength(30)
    expect(days[0]!.localDayKey).toBe(epochDayToDayKey(START + 15))
    expect(spanDays).toBe(30)
  })

  it('Given fewer entries than the minimum, should be dark', () => {
    expect(assessDayWindow(consecutive(9), GATES, isCovered).dark).toBe(true)
    expect(assessDayWindow(consecutive(10), GATES, isCovered).dark).toBe(false)
  })

  it('Given sparse days, should be dark by density', () => {
    const sparse = Array.from({ length: 12 }, (_, index) => ({
      localDayKey: epochDayToDayKey(START + index * 3),
      covered: true,
    }))
    const result = assessDayWindow(sparse, { ...GATES, windowMaxDays: 90 }, isCovered)
    expect(result.spanDays).toBe(34)
    expect(result.dark).toBe(true)
  })

  it('Given coverage under the minimum, should suppress coverage and report the ratio', () => {
    const items = consecutive(20).map((item, index) => ({ ...item, covered: index < 10 }))
    const result = assessDayWindow(items, GATES, isCovered)
    expect(result.coverage).toBe(0.5)
    expect(result.coverageSuppressed).toBe(true)
  })

  it('Given coverage at the minimum, should not suppress', () => {
    const items = consecutive(10).map((item, index) => ({ ...item, covered: index < 6 }))
    expect(assessDayWindow(items, GATES, isCovered).coverageSuppressed).toBe(false)
  })
})
