import { describe, expect, it } from 'vitest'
import { pulseFixture } from '../../../core/admin.fixtures'
import {
  TIDES_PLUS_DECISION_DAY,
  calendarFraction,
  calendarTicks,
  paceReading,
  peopleFraction,
  peopleTicks,
  timeLeftText,
} from './milestone-math'

const NOW = new Date(2026, 9, 19)

const metricDay = (day: string, serverMau: number) => ({
  day,
  serverDau: 0,
  serverWau: 0,
  serverMau,
})

describe('[milestone math]', () => {
  it('Given people this month, should place the marker as a share of the threshold and never past it', () => {
    expect(peopleFraction(142, 500)).toBeCloseTo(0.284)
    expect(peopleFraction(612, 500)).toBe(1)
    expect(peopleFraction(0, 500)).toBe(0)
  })

  it('Given a threshold of 500, should tick every 50 and label 0, 250 and 500', () => {
    const ticks = peopleTicks(500)
    expect(ticks).toHaveLength(11)
    expect(ticks.filter((tick) => tick.label !== null).map((tick) => tick.label)).toEqual(['0', '250', '500'])
  })

  it('Given today between the decision and the deadline, should place it on the calendar', () => {
    expect(calendarFraction(TIDES_PLUS_DECISION_DAY, TIDES_PLUS_DECISION_DAY, '2027-03-01')).toBe(0)
    expect(calendarFraction('2027-03-01', TIDES_PLUS_DECISION_DAY, '2027-03-01')).toBe(1)
    expect(calendarFraction('2026-10-19', TIDES_PLUS_DECISION_DAY, '2027-03-01')).toBeCloseTo(46 / 179)
  })

  it('Given the decision and the deadline, should tick each month between them and label the ends', () => {
    const ticks = calendarTicks(TIDES_PLUS_DECISION_DAY, '2027-03-01', NOW)
    expect(ticks).toHaveLength(7)
    expect(ticks[0]?.label).toBe('3 Sep')
    expect(ticks.at(-1)?.label).toBe('1 Mar 2027')
    expect(ticks.slice(1, -1).every((tick) => !tick.major && tick.label === null)).toBe(true)
  })

  it('Given days remaining, should say it in weeks, then days, then today', () => {
    expect(timeLeftText(133)).toBe('in 19 weeks')
    expect(timeLeftText(9)).toBe('in 9 days')
    expect(timeLeftText(1)).toBe('in 1 day')
    expect(timeLeftText(0)).toBe('today')
  })

  it('Given under four weeks of history, should give no pace at all', () => {
    const pulse = pulseFixture({
      metricHistoryStartsOn: '2026-10-01',
      metricDays: [metricDay('2026-10-01', 120), metricDay('2026-10-19', 142)],
    })
    expect(paceReading(pulse, '2026-10-19')).toBeNull()
    expect(paceReading(pulseFixture(), '2026-10-19')).toBeNull()
  })

  it('Given a slow four weeks, should say the date comes first and mark it directional', () => {
    const pulse = pulseFixture({
      metricHistoryStartsOn: '2026-09-01',
      metricDays: [metricDay('2026-09-21', 131), metricDay('2026-10-19', 142)],
    })
    expect(paceReading(pulse, '2026-10-19')).toEqual({
      text: "At the past four weeks' pace, up 11 people, the date comes first.",
      smallSample: true,
    })
  })

  it('Given a fast four weeks, should say the threshold comes first', () => {
    const pulse = pulseFixture({
      metricHistoryStartsOn: '2026-09-01',
      metricDays: [metricDay('2026-09-21', 42), metricDay('2026-10-19', 142)],
    })
    expect(paceReading(pulse, '2026-10-19')).toEqual({
      text: "At the past four weeks' pace, up 100 people, 500 people a month comes first.",
      smallSample: false,
    })
  })

  it('Given a falling month, should say down and that the date comes first', () => {
    const pulse = pulseFixture({
      metricHistoryStartsOn: '2026-09-01',
      metricDays: [metricDay('2026-09-21', 143), metricDay('2026-10-19', 142)],
    })
    expect(paceReading(pulse, '2026-10-19')?.text).toBe(
      "At the past four weeks' pace, down 1 person, the date comes first.",
    )
  })
})
