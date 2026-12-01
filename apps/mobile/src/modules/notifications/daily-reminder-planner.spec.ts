import { describe, expect, it } from 'vitest'
import {
  computeDailyReminderTimes,
  localDayKey,
  type LastFiredStamps,
} from './daily-reminder-planner'

const monday8pmSharp = new Date('2026-05-18T20:00:00')
const mondayEvening = new Date('2026-05-18T18:00:00')
const mondayAfter8pm = new Date('2026-05-18T20:30:00')

const nothingFired: LastFiredStamps = { anyTrigger: null, dailyReminder: null }

describe('[computeDailyReminderTimes]', () => {
  it('Given no constraints, should plan one reminder per day across the 7-day horizon', () => {
    const times = computeDailyReminderTimes(mondayEvening, new Set(), nothingFired, false)
    expect(times).toHaveLength(7)
    expect(times[0]?.toISOString()).toBe(monday8pmSharp.toISOString())
    times.forEach((at) => {
      expect(at.getHours()).toBe(20)
      expect(at.getMinutes()).toBe(0)
    })
  })

  it('Given a moon-phase/sign day matches a planned day, should skip that day only', () => {
    const tuesdayKey = localDayKey(new Date('2026-05-19T00:00:00'))
    const times = computeDailyReminderTimes(
      mondayEvening,
      new Set([tuesdayKey]),
      nothingFired,
      false,
    )
    expect(times).toHaveLength(6)
    expect(times.some((at) => localDayKey(at) === tuesdayKey)).toBe(false)
  })

  it('Given today is already past 20:00, should skip today and keep the rest', () => {
    const times = computeDailyReminderTimes(mondayAfter8pm, new Set(), nothingFired, false)
    expect(times).toHaveLength(6)
    expect(times.some((at) => localDayKey(at) === localDayKey(mondayAfter8pm))).toBe(
      false,
    )
  })

  it('Given the reminder itself already fired today, should skip today and keep the rest', () => {
    const firedEarlierToday = new Date('2026-05-18T09:00:00').toISOString()
    const times = computeDailyReminderTimes(
      mondayEvening,
      new Set(),
      { anyTrigger: null, dailyReminder: firedEarlierToday },
      false,
    )
    expect(times).toHaveLength(6)
    expect(times.some((at) => localDayKey(at) === localDayKey(mondayEvening))).toBe(
      false,
    )
  })

  it('Given any other trigger already fired today, should skip today too (the one-per-day cap is shared)', () => {
    const firedEarlierToday = new Date('2026-05-18T09:00:00').toISOString()
    const times = computeDailyReminderTimes(
      mondayEvening,
      new Set(),
      { anyTrigger: firedEarlierToday, dailyReminder: null },
      false,
    )
    expect(times).toHaveLength(6)
    expect(times.some((at) => localDayKey(at) === localDayKey(mondayEvening))).toBe(
      false,
    )
  })

  it('Given a fire from a previous day, should still plan today', () => {
    const firedYesterday = new Date('2026-05-17T09:00:00').toISOString()
    const times = computeDailyReminderTimes(
      mondayEvening,
      new Set(),
      { anyTrigger: firedYesterday, dailyReminder: firedYesterday },
      false,
    )
    expect(times).toHaveLength(7)
  })

  it('Given an unparseable stamp, should treat it as never fired rather than lose the day', () => {
    const times = computeDailyReminderTimes(
      mondayEvening,
      new Set(),
      { anyTrigger: 'not-a-date', dailyReminder: 'not-a-date' },
      false,
    )
    expect(times).toHaveLength(7)
  })

  it('Given the user already logged an entry today, should skip today and keep the rest', () => {
    const times = computeDailyReminderTimes(mondayEvening, new Set(), nothingFired, true)
    expect(times).toHaveLength(6)
    expect(times.some((at) => localDayKey(at) === localDayKey(mondayEvening))).toBe(
      false,
    )
  })

  it('Given a chosen hour, should plan every day at that hour instead of the default', () => {
    const mondayEarlyMorning = new Date('2026-05-18T05:00:00')
    const times = computeDailyReminderTimes(
      mondayEarlyMorning,
      new Set(),
      nothingFired,
      false,
      7,
    )
    expect(times).toHaveLength(7)
    times.forEach((at) => {
      expect(at.getHours()).toBe(7)
      expect(at.getMinutes()).toBe(0)
    })
  })

  it('Given a chosen hour already past today, should skip today and keep the rest', () => {
    const chosenHourPast = new Date('2026-05-18T21:00:00')
    const times = computeDailyReminderTimes(
      chosenHourPast,
      new Set(),
      nothingFired,
      false,
      20,
    )
    expect(times).toHaveLength(6)
    expect(
      times.some((at) => localDayKey(at) === localDayKey(chosenHourPast)),
    ).toBe(false)
  })
})
