import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { pulseFixture } from '../../core/admin.fixtures'
import {
  averageDayText,
  changeDirection,
  readingSentence,
  stickinessDefinition,
  stickinessTileText,
  weekChangeText,
} from './overview-text'

describe('[overview text]', () => {
  it('Given counts under 30, should hold level within two either way', () => {
    expect(changeDirection(12, 10)).toBe('held level')
    expect(changeDirection(13, 10)).toBe('rose')
    expect(changeDirection(7, 10)).toBe('fell')
  })

  it('Given larger counts, should hold level within ten percent', () => {
    expect(changeDirection(110, 100)).toBe('held level')
    expect(changeDirection(111, 100)).toBe('rose')
    expect(changeDirection(89, 100)).toBe('fell')
  })

  it('Given a pulse, should read the month and the week in one sentence', () => {
    expect(readingSentence(pulseFixture())).toBe(
      '142 people opened Tides in the past 30 days, and 61 checked in. New accounts rose on the week before; check-ins held level.',
    )
  })

  const monthCounts = (opened: number, checkedIn: number) =>
    pulseFixture({
      serverActive: {
        definition: 'server',
        dau: { value: 0, smallSample: true },
        wau: { value: opened, smallSample: true },
        mau: { value: opened, smallSample: true },
      },
      checkInActive: {
        definition: 'check-in',
        dau: { value: 0, smallSample: true },
        wau: { value: checkedIn, smallSample: true },
        mau: { value: checkedIn, smallSample: true },
      },
    })

  it('Given one person and no check-ins, should keep the sentence honest', () => {
    expect(readingSentence(monthCounts(1, 0))).toMatch(/^1 person opened Tides in the past 30 days, and none checked in\./)
  })

  it('Given check-ins from people the server did not count, should still name them, never as a share of the openers', () => {
    expect(readingSentence(monthCounts(0, 2))).toMatch(/^0 people opened Tides in the past 30 days, and 2 checked in\./)
  })

  it('Given nobody opened Tides and nobody checked in, should stop after the first clause', () => {
    expect(readingSentence(monthCounts(0, 0))).toMatch(/^0 people opened Tides in the past 30 days\. New accounts/)
  })

  it('Given a small week, should write the change in counts, and in percent once it is larger', () => {
    expect(weekChangeText({ current: 9, previous: 5 })).toBe('4 more than the 7 days before')
    expect(weekChangeText({ current: 4, previous: 7 })).toBe('3 fewer than the 7 days before')
    expect(weekChangeText({ current: 112, previous: 100 })).toBe('12% more than the 7 days before')
    expect(weekChangeText({ current: 5, previous: 5 })).toBe('The same as the 7 days before')
  })

  it('Given the month stickiness, should name the same check-in month the tile shows, not the openers', () => {
    expect(averageDayText(pulseFixture())).toBe("on an average day, 12 of the month's 61 checked in")
    const quiet = pulseFixture({
      checkInActive: {
        definition: 'check-in',
        dau: { value: 1, smallSample: true },
        wau: { value: 7, smallSample: true },
        mau: { value: 17, smallSample: true },
      },
      stickiness: {
        ...pulseFixture().stickiness,
        checkInMonth: { pct: 32.7, smallSample: true, averageDau: 5.6 },
      },
    })
    expect(averageDayText(quiet)).toBe("on an average day, 5.6 of the month's 17 checked in")
  })

  it('Given server stickiness exists, should offer it as the other count, and drop it when it does not', () => {
    const base =
      'People who checked in on an average day of the past 30, today included, divided by everyone who checked in across those 30 days.'
    expect(stickinessDefinition(pulseFixture())).toBe(
      `${base} Counting phones that reached the server, over the past 7 days, it is 18%.`,
    )
    const noHistory = pulseFixture({
      stickiness: { ...pulseFixture().stickiness, server: { pct: null, smallSample: true, days: [] } },
    })
    expect(stickinessDefinition(noHistory)).toBe(base)
  })

  it('Given the month stickiness, should show its figure on the tile, not the server one', () => {
    expect(stickinessTileText(pulseFixture())).toEqual({
      value: '20',
      suffix: '%',
      muted: false,
      smallSample: false,
      sub: "on an average day, 12 of the month's 61 checked in",
    })
  })

  it('Given nobody checked in this month, should say not yet', () => {
    const quiet = pulseFixture({
      stickiness: {
        ...pulseFixture().stickiness,
        checkInMonth: { pct: null, smallSample: true, averageDau: 0 },
      },
    })
    expect(stickinessTileText(quiet)).toEqual({
      value: 'Not yet',
      muted: true,
      smallSample: false,
      sub: 'No check-ins in the past 30 days',
    })
  })

  it('Given an API from before the month stickiness, should leave the tile blank rather than throw', () => {
    const { checkIn, server } = pulseFixture().stickiness
    const olderApi = pulseFixture({
      // The older API omits checkInMonth, which the current type requires.
      stickiness: { checkIn, server } as unknown as Models.AdminPulse['stickiness'],
    })
    expect(stickinessTileText(olderApi)).toEqual({ value: '', muted: false, smallSample: false, sub: null })
  })
})
