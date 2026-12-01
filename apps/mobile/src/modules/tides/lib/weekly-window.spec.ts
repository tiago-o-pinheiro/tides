import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { completedWeekEndKey, isWeeklyForCompletedWeek } from './weekly-window'

const weeklyWith = (weekEnd: string | undefined): Models.InsightItem => ({
  id: 'weekly-1',
  userId: 'u1',
  moodEntryId: null,
  cadence: 'weekly',
  source: 'ai',
  locale: 'es',
  title: 'La semana',
  body: 'Cuerpo',
  ...(weekEnd !== undefined ? { contextJson: { weekEnd, weekStart: '2026-07-13' } } : {}),
  createdAt: '2026-07-20T09:00:00.000Z',
})

describe('[completedWeekEndKey]', () => {
  it('Given a Wednesday, should return that week Monday — the exclusive end of the completed week', () => {
    expect(completedWeekEndKey(new Date(2026, 6, 22, 14, 0, 0))).toBe('2026-07-20')
  })

  it('Given a Monday, should return that same Monday', () => {
    expect(completedWeekEndKey(new Date(2026, 6, 20, 0, 30, 0))).toBe('2026-07-20')
  })

  it('Given a Sunday, should return the Monday that opened the running week', () => {
    expect(completedWeekEndKey(new Date(2026, 6, 19, 23, 30, 0))).toBe('2026-07-13')
  })
})

describe('[isWeeklyForCompletedWeek]', () => {
  it('Given a weekly whose weekEnd is the running week Monday, should read as current', () => {
    expect(isWeeklyForCompletedWeek(weeklyWith('2026-07-20'), new Date(2026, 6, 22))).toBe(true)
  })

  it('Given a weekly from the week before last, should read as stale', () => {
    expect(isWeeklyForCompletedWeek(weeklyWith('2026-07-13'), new Date(2026, 6, 22))).toBe(false)
  })

  it('Given no weekly at all, should read as stale so the caller fetches', () => {
    expect(isWeeklyForCompletedWeek(null, new Date(2026, 6, 22))).toBe(false)
    expect(isWeeklyForCompletedWeek(undefined, new Date(2026, 6, 22))).toBe(false)
  })

  it('Given a legacy weekly with no window in its context, should read as stale', () => {
    expect(isWeeklyForCompletedWeek(weeklyWith(undefined), new Date(2026, 6, 22))).toBe(false)
  })
})
