import { describe, expect, it, vi } from 'vitest'
import {
  canFireNow,
  capWithinRollingWindow,
  recordFiredInPrefs,
  releaseCadenceReservation,
  spaceOutByMinGap,
  unrecordedPastPhaseTimes,
  withoutFutureArmedPhaseTimes,
  withinSharedWeeklyBudget,
  type CadenceTrigger,
} from './notify-cadence'
import { DEFAULT_NOTIFY_PREFS, type NotifyPrefs } from './notify-prefs.types'

const enabledPrefs = (overrides: Partial<NotifyPrefs> = {}): NotifyPrefs => ({
  ...DEFAULT_NOTIFY_PREFS,
  master: true,
  moonPhase: true,
  newInsight: true,
  moonSign: true,
  ...overrides,
})

const dailyReminderPrefs = (
  overrides: Partial<NotifyPrefs> = {},
): NotifyPrefs =>
  enabledPrefs({ moonPhase: false, dailyReminder: true, ...overrides })

const tuesdayMidday = new Date('2026-05-19T12:00:00')
const tuesdayLateMorning = new Date('2026-05-19T10:00:00')
const tuesdayNight = new Date('2026-05-19T23:00:00')
const tuesdayEarlyMorning = new Date('2026-05-19T07:30:00')
const tuesdayBoundaryOpens = new Date('2026-05-19T08:00:00')
const tuesdayBoundaryCloses = new Date('2026-05-19T21:59:59')

describe('[canFireNow]', () => {
  it('Given master is off, should refuse', () => {
    const prefs = enabledPrefs({ master: false })
    const result = canFireNow(prefs, 'moonPhase', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'master-off' })
  })

  it.each<[CadenceTrigger, keyof NotifyPrefs]>([
    ['moonPhase', 'moonPhase'],
    ['newInsight', 'newInsight'],
    ['moonSign', 'moonSign'],
    ['dailyReminder', 'dailyReminder'],
  ])(
    'Given %s trigger is off, should refuse',
    (trigger, prefKey) => {
      const prefs = enabledPrefs({ [prefKey]: false } as Partial<NotifyPrefs>)
      const result = canFireNow(prefs, trigger, tuesdayMidday)
      expect(result).toEqual({ allowed: false, reason: 'trigger-off' })
    },
  )

  it('Given overnight (22:00), should refuse', () => {
    const result = canFireNow(enabledPrefs(), 'moonPhase', tuesdayNight)
    expect(result).toEqual({ allowed: false, reason: 'overnight' })
  })

  it('Given early morning (07:30), should refuse', () => {
    const result = canFireNow(enabledPrefs(), 'moonPhase', tuesdayEarlyMorning)
    expect(result).toEqual({ allowed: false, reason: 'overnight' })
  })

  it('Given the daytime boundary at 08:00, should allow', () => {
    const result = canFireNow(enabledPrefs(), 'moonPhase', tuesdayBoundaryOpens)
    expect(result.allowed).toBe(true)
  })

  it('Given the daytime boundary at 21:59, should allow', () => {
    const result = canFireNow(enabledPrefs(), 'moonPhase', tuesdayBoundaryCloses)
    expect(result.allowed).toBe(true)
  })

  it('Given a fire earlier today, should refuse the daily cap', () => {
    const earlier = new Date('2026-05-19T09:00:00')
    const prefs = enabledPrefs({ lastFiredAt: earlier.toISOString() })
    const result = canFireNow(prefs, 'moonPhase', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given a fire 23h ago that fell on a different calendar day, should allow (same-local-day cap only, no rolling 24h window)', () => {
    const last = new Date(tuesdayMidday.getTime() - 23 * 60 * 60 * 1000)
    const prefs = enabledPrefs({ lastFiredAt: last.toISOString() })
    const result = canFireNow(prefs, 'moonPhase', tuesdayMidday)
    expect(result.allowed).toBe(true)
  })

  it('Given two fires this week, should refuse the weekly cap', () => {
    const mondayOfThisWeek = new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0))
    const prefs = enabledPrefs({
      lastFiredAt: new Date('2026-05-18T10:00:00').toISOString(),
      firedThisWeek: 2,
      weekResetAt: mondayOfThisWeek.toISOString(),
    })
    expect(canFireNow(prefs, 'moonPhase', tuesdayMidday)).toEqual({
      allowed: false,
      reason: 'weekly-cap',
    })
  })

  it('Given two fires last week, should allow on a new Monday', () => {
    const lastMonday = new Date(Date.UTC(2026, 4, 11, 0, 0, 0, 0))
    const prefs = enabledPrefs({
      lastFiredAt: new Date('2026-05-14T10:00:00').toISOString(),
      firedThisWeek: 2,
      weekResetAt: lastMonday.toISOString(),
    })
    expect(canFireNow(prefs, 'moonPhase', tuesdayLateMorning).allowed).toBe(true)
  })

  it('Given moonSign trigger with two fires already this week, should still allow (weekly-cap exemption, locked 2026-06-08)', () => {
    const mondayOfThisWeek = new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0))
    const prefs = enabledPrefs({
      lastFiredAt: new Date('2026-05-18T10:00:00').toISOString(),
      firedThisWeek: 2,
      weekResetAt: mondayOfThisWeek.toISOString(),
    })
    expect(canFireNow(prefs, 'moonSign', tuesdayMidday).allowed).toBe(true)
  })

  it('Given moonSign trigger with a fire earlier today, should still refuse the shared daily cap', () => {
    const earlier = new Date('2026-05-19T09:00:00')
    const prefs = enabledPrefs({ lastFiredAt: earlier.toISOString() })
    const result = canFireNow(prefs, 'moonSign', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given moonSign trigger overnight, should still refuse the shared quiet hours', () => {
    const result = canFireNow(enabledPrefs(), 'moonSign', tuesdayNight)
    expect(result).toEqual({ allowed: false, reason: 'overnight' })
  })
})

describe('[canFireNow] dailyReminder', () => {
  it('Given master off, should refuse', () => {
    const prefs = dailyReminderPrefs({ master: false })
    const result = canFireNow(prefs, 'dailyReminder', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'master-off' })
  })

  it('Given overnight, should refuse', () => {
    const result = canFireNow(dailyReminderPrefs(), 'dailyReminder', tuesdayNight)
    expect(result).toEqual({ allowed: false, reason: 'overnight' })
  })

  it('Given the reminder already fired earlier today (via recordFiredInPrefs), should refuse the shared daily cap', () => {
    const earlier = new Date('2026-05-19T09:00:00')
    const firedPrefs = recordFiredInPrefs(dailyReminderPrefs(), earlier, 'dailyReminder')
    const result = canFireNow(firedPrefs, 'dailyReminder', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given another trigger already fired today (shared lastFiredAt set), should refuse the reminder too (the matrix spans all four triggers)', () => {
    const earlier = new Date('2026-05-19T09:00:00')
    const prefs = dailyReminderPrefs({ lastFiredAt: earlier.toISOString() })
    const result = canFireNow(prefs, 'dailyReminder', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given the weekly cap already reached, should still allow (exempt)', () => {
    const mondayOfThisWeek = new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0))
    const prefs = dailyReminderPrefs({
      firedThisWeek: 2,
      weekResetAt: mondayOfThisWeek.toISOString(),
    })
    const result = canFireNow(prefs, 'dailyReminder', tuesdayMidday)
    expect(result).toEqual({ allowed: true })
  })
})

describe('[recordFiredInPrefs] week boundary is UTC-anchored, not local wall-clock (FIX7 item 6)', () => {
  it('Given the local calendar getters would compute a different week boundary (simulating a device that just changed timezone), should anchor weekResetAt to UTC and never consult local day/hour setters', () => {
    const now = new Date('2026-05-19T12:00:00.000Z')
    const getDaySpy = vi.spyOn(Date.prototype, 'getDay')
    const setHoursSpy = vi.spyOn(Date.prototype, 'setHours')
    const setDateSpy = vi.spyOn(Date.prototype, 'setDate')

    const next = recordFiredInPrefs(enabledPrefs(), now, 'moonPhase')

    expect(next.weekResetAt).toBe(
      new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0)).toISOString(),
    )
    expect(getDaySpy).not.toHaveBeenCalled()
    expect(setHoursSpy).not.toHaveBeenCalled()
    expect(setDateSpy).not.toHaveBeenCalled()

    getDaySpy.mockRestore()
    setHoursSpy.mockRestore()
    setDateSpy.mockRestore()
  })
})

describe('[recordFiredInPrefs]', () => {
  it('Given an empty record, should set firedThisWeek to 1 and stamp the week', () => {
    const next = recordFiredInPrefs(enabledPrefs(), tuesdayLateMorning, 'moonPhase')
    expect(next.firedThisWeek).toBe(1)
    expect(next.lastFiredAt).toBe(tuesdayLateMorning.toISOString())
    expect(next.weekResetAt).toBe(new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0)).toISOString())
  })

  it('Given a fire earlier this week, should increment', () => {
    const mondayOfThisWeek = new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0))
    const prefs = enabledPrefs({
      firedThisWeek: 1,
      weekResetAt: mondayOfThisWeek.toISOString(),
    })
    const next = recordFiredInPrefs(prefs, tuesdayLateMorning, 'moonPhase')
    expect(next.firedThisWeek).toBe(2)
  })

  it('Given a fire from last week, should reset to 1', () => {
    const lastMonday = new Date(Date.UTC(2026, 4, 11, 0, 0, 0, 0))
    const prefs = enabledPrefs({
      firedThisWeek: 2,
      weekResetAt: lastMonday.toISOString(),
    })
    const next = recordFiredInPrefs(prefs, tuesdayLateMorning, 'moonPhase')
    expect(next.firedThisWeek).toBe(1)
    expect(next.weekResetAt).toBe(new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0)).toISOString())
  })

  it('Given a weekly-cap-exempt trigger (moonSign), should stamp the shared lastFiredAt but leave firedThisWeek/weekResetAt untouched (weekly cap stays scoped to moonPhase+newInsight)', () => {
    const mondayOfThisWeek = new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0))
    const prefs = enabledPrefs({
      firedThisWeek: 1,
      weekResetAt: mondayOfThisWeek.toISOString(),
      lastFiredAt: null,
    })
    const next = recordFiredInPrefs(prefs, tuesdayLateMorning, 'moonSign')
    expect(next.firedThisWeek).toBe(1)
    expect(next.weekResetAt).toBe(mondayOfThisWeek.toISOString())
    expect(next.lastFiredAt).toBe(tuesdayLateMorning.toISOString())
  })

  it('Given the dailyReminder trigger, should stamp both its own dailyReminderFiredAt and the shared lastFiredAt, leaving firedThisWeek untouched', () => {
    const prefs = enabledPrefs({ lastFiredAt: null, dailyReminderFiredAt: null })
    const next = recordFiredInPrefs(prefs, tuesdayLateMorning, 'dailyReminder')
    expect(next.dailyReminderFiredAt).toBe(tuesdayLateMorning.toISOString())
    expect(next.lastFiredAt).toBe(tuesdayLateMorning.toISOString())
    expect(next.firedThisWeek).toBe(prefs.firedThisWeek)
  })

  it('Given a weekly-cap-exempt trigger (dailyReminder) fires twice, should keep firedThisWeek at 0 while still stamping the shared lastFiredAt', () => {
    const mondayOfThisWeek = new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0))
    let prefs = enabledPrefs({
      firedThisWeek: 0,
      weekResetAt: mondayOfThisWeek.toISOString(),
      lastFiredAt: null,
    })
    prefs = recordFiredInPrefs(prefs, tuesdayLateMorning, 'dailyReminder')
    prefs = recordFiredInPrefs(prefs, tuesdayLateMorning, 'dailyReminder')
    expect(prefs.firedThisWeek).toBe(0)
    expect(prefs.lastFiredAt).toBe(tuesdayLateMorning.toISOString())
  })
})

describe('[canFireNow] the one-per-day cap spans all four triggers, on same-local-day semantics (2026-08-14 fix)', () => {
  it('Given a dailyReminder fired yesterday evening, should NOT block a newInsight this morning (starvation fix — same-local-day cap only)', () => {
    const mondayEvening = new Date('2026-05-18T20:00:00')
    const prefs = recordFiredInPrefs(
      enabledPrefs({ dailyReminder: true }),
      mondayEvening,
      'dailyReminder',
    )
    expect(canFireNow(prefs, 'newInsight', tuesdayLateMorning).allowed).toBe(true)
  })

  it('Given a dailyReminder fired earlier today, should block a newInsight later today (the shared cap, restored)', () => {
    const prefs = recordFiredInPrefs(
      enabledPrefs({ dailyReminder: true }),
      tuesdayLateMorning,
      'dailyReminder',
    )
    const result = canFireNow(prefs, 'newInsight', tuesdayMidday)
    expect(result).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given a moonSign fired earlier today, should block a newInsight later the same evening', () => {
    const morning = new Date('2026-05-19T09:00:00')
    const evening = new Date('2026-05-19T21:00:00')
    const prefs = recordFiredInPrefs(enabledPrefs(), morning, 'moonSign')
    const result = canFireNow(prefs, 'newInsight', evening)
    expect(result).toEqual({ allowed: false, reason: 'daily-cap' })
  })
})

describe('[releaseCadenceReservation]', () => {
  it('Given nothing else recorded since the reservation, should restore every cadence field to its pre-reservation value', () => {
    const before = enabledPrefs()
    const recorded = recordFiredInPrefs(before, tuesdayLateMorning, 'newInsight')

    const released = releaseCadenceReservation(recorded, { before, recorded })

    expect(released.lastFiredAt).toBeNull()
    expect(released.firedThisWeek).toBe(0)
    expect(released.weekResetAt).toBeNull()
    expect(canFireNow(released, 'newInsight', tuesdayMidday).allowed).toBe(true)
  })

  it('Given a dailyReminder reservation, should restore its own stamp alongside the shared one', () => {
    const before = dailyReminderPrefs()
    const recorded = recordFiredInPrefs(before, tuesdayLateMorning, 'dailyReminder')

    const released = releaseCadenceReservation(recorded, { before, recorded })

    expect(released.dailyReminderFiredAt).toBeNull()
    expect(released.lastFiredAt).toBeNull()
  })

  it('Given another notification recorded a fire since the reservation, should leave the prefs untouched rather than erase a real fire', () => {
    const before = enabledPrefs()
    const recorded = recordFiredInPrefs(before, tuesdayLateMorning, 'newInsight')
    const somethingElseFired = recordFiredInPrefs(recorded, tuesdayMidday, 'moonPhase')

    const released = releaseCadenceReservation(somethingElseFired, { before, recorded })

    expect(released).toBe(somethingElseFired)
  })

  it('Given unrelated prefs changed since the reservation, should still release the budget and keep the newer choices', () => {
    const before = enabledPrefs()
    const recorded = recordFiredInPrefs(before, tuesdayLateMorning, 'newInsight')
    const userTurnedMoonSignOff: NotifyPrefs = { ...recorded, moonSign: false }

    const released = releaseCadenceReservation(userTurnedMoonSignOff, { before, recorded })

    expect(released.moonSign).toBe(false)
    expect(released.lastFiredAt).toBeNull()
  })
})

describe('[spaceOutByMinGap]', () => {
  const at = (iso: string) => ({ at: new Date(iso) })

  it('Given a candidate less than 24h from an existing claimed time, should drop it', () => {
    const existing = [new Date('2026-05-19T08:00:00Z')]
    const candidates = [at('2026-05-19T20:00:00Z')]
    expect(spaceOutByMinGap(existing, candidates)).toEqual([])
  })

  it('Given a candidate exactly 24h from an existing claimed time, should keep it', () => {
    const existing = [new Date('2026-05-19T08:00:00Z')]
    const candidates = [at('2026-05-20T08:00:00Z')]
    expect(spaceOutByMinGap(existing, candidates)).toEqual(candidates)
  })

  it('Given two candidates on different calendar days but under 24h apart, should drop the second (no two triggers within 24h)', () => {
    const candidates = [at('2026-05-19T14:00:00Z'), at('2026-05-20T09:00:00Z')]
    expect(spaceOutByMinGap([], candidates)).toEqual([candidates[0]])
  })

  it('Given no existing claims and well-spaced candidates, should keep all of them', () => {
    const candidates = [at('2026-05-19T08:00:00Z'), at('2026-05-27T08:00:00Z')]
    expect(spaceOutByMinGap([], candidates)).toEqual(candidates)
  })
})

describe('[capWithinRollingWindow]', () => {
  const at = (iso: string) => ({ at: new Date(iso) })

  it('Given the 2/week ceiling already reached within the armed set, should drop a third candidate landing in the same rolling week', () => {
    const existing = [new Date('2026-05-05T08:00:00Z'), new Date('2026-05-08T08:00:00Z')]
    const candidates = [at('2026-05-10T08:00:00Z')]
    expect(capWithinRollingWindow(existing, candidates)).toEqual([])
  })

  it('Given a candidate landing outside every existing 7-day window, should keep it', () => {
    const existing = [new Date('2026-05-05T08:00:00Z'), new Date('2026-05-08T08:00:00Z')]
    const candidates = [at('2026-05-20T08:00:00Z')]
    expect(capWithinRollingWindow(existing, candidates)).toEqual(candidates)
  })

  it('Given naturally-spaced candidates (~7.4 days apart, the real moon-phase cadence), should keep all of them under the 2/week ceiling', () => {
    const candidates = [
      at('2026-05-05T08:00:00Z'),
      at('2026-05-12T13:00:00Z'),
      at('2026-05-19T18:00:00Z'),
    ]
    expect(capWithinRollingWindow([], candidates)).toEqual(candidates)
  })
})

describe('[shared Echoes + moon-phase weekly budget]', () => {
  const at = (iso: string) => ({ at: new Date(iso) })
  const weekMonday = new Date(Date.UTC(2026, 4, 18)).toISOString()

  it('Given two Echoes notices this week, should drop a phase candidate in the same week', () => {
    const prefs = enabledPrefs({ firedThisWeek: 2, weekResetAt: weekMonday })
    const kept = withinSharedWeeklyBudget(
      prefs,
      [at('2026-05-21T09:00:00'), at('2026-05-27T09:00:00')],
      tuesdayMidday,
    )
    expect(kept).toEqual([at('2026-05-27T09:00:00')])
  })

  it('Given prefs saved before the budget fields existed, should still schedule within the cap', () => {
    const { lastCappedFiredAt: _omitted, ...legacy } = enabledPrefs()
    const kept = withinSharedWeeklyBudget(
      legacy,
      [at('2026-05-21T09:00:00'), at('2026-05-22T09:00:00'), at('2026-05-23T09:00:00')],
      tuesdayMidday,
    )
    expect(kept).toHaveLength(2)
  })

  it('Given a capped notice fired today, should drop a phase candidate on that local day', () => {
    const prefs = enabledPrefs({
      lastFiredAt: tuesdayMidday.toISOString(),
      lastCappedFiredAt: tuesdayMidday.toISOString(),
    })
    const kept = withinSharedWeeklyBudget(
      prefs,
      [at('2026-05-19T20:00:00'), at('2026-05-21T09:00:00')],
      tuesdayMidday,
    )
    expect(kept).toEqual([at('2026-05-21T09:00:00')])
  })

  it('Given a moonSign or reminder fired today, should keep a phase candidate that day', () => {
    const recorded = recordFiredInPrefs(enabledPrefs(), tuesdayMidday, 'moonSign')
    const kept = withinSharedWeeklyBudget(recorded, [at('2026-05-19T20:00:00')], tuesdayMidday)
    expect(kept).toHaveLength(1)
    expect(recorded.firedThisWeek).toBe(0)
  })

  it('Given one Echoes notice and two scheduled phase notices this week, should deny a new Echoes notice', () => {
    const prefs = enabledPrefs({ firedThisWeek: 1, weekResetAt: weekMonday })
    const pending = [new Date('2026-05-21T09:00:00')]
    expect(canFireNow(prefs, 'newInsight', tuesdayMidday, pending)).toEqual({
      allowed: false,
      reason: 'weekly-cap',
    })
  })

  it('Given a phase notice pending later today, should deny Echoes with the daily reason', () => {
    expect(
      canFireNow(enabledPrefs(), 'newInsight', tuesdayMidday, [new Date('2026-05-19T20:00:00')]),
    ).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given a phase notice pending next week, should allow Echoes', () => {
    expect(
      canFireNow(enabledPrefs(), 'newInsight', tuesdayMidday, [new Date('2026-05-26T09:00:00')]),
    ).toEqual({ allowed: true })
  })

  it('Given pending phase notices filling the week, should not block moonSign or the reminder', () => {
    const pending = [new Date('2026-05-21T09:00:00'), new Date('2026-05-22T09:00:00')]
    expect(canFireNow(enabledPrefs(), 'moonSign', tuesdayMidday, pending)).toEqual({ allowed: true })
    expect(canFireNow(dailyReminderPrefs(), 'dailyReminder', tuesdayMidday, pending)).toEqual({
      allowed: true,
    })
  })
})

describe('[a phase notice delivered while the app was backgrounded]', () => {
  const pastPhase = new Date('2026-05-18T09:00:00')
  const armedPrefs = (overrides: Partial<NotifyPrefs> = {}) =>
    enabledPrefs({ armedMoonPhaseAt: [pastPhase.toISOString()], ...overrides })

  it('Given a past armed phase time never recorded, should count it against the Echoes weekly cap', () => {
    const prefs = armedPrefs({ firedThisWeek: 1, weekResetAt: new Date(Date.UTC(2026, 4, 18)).toISOString() })
    const pending = unrecordedPastPhaseTimes(prefs, tuesdayMidday)
    expect(canFireNow(prefs, 'newInsight', tuesdayMidday, pending)).toEqual({
      allowed: false,
      reason: 'weekly-cap',
    })
  })

  it('Given the missed phase notice, should allow one Echoes notice and refuse the second', () => {
    const first = canFireNow(armedPrefs(), 'newInsight', tuesdayMidday, unrecordedPastPhaseTimes(armedPrefs(), tuesdayMidday))
    expect(first).toEqual({ allowed: true })
    const afterFirst = recordFiredInPrefs(armedPrefs(), tuesdayMidday, 'newInsight')
    const later = new Date('2026-05-21T12:00:00')
    expect(
      canFireNow(afterFirst, 'newInsight', later, unrecordedPastPhaseTimes(afterFirst, later)),
    ).toEqual({ allowed: false, reason: 'weekly-cap' })
  })

  it('Given a missed phase notice earlier today, should deny Echoes with the daily reason', () => {
    const sameDay = enabledPrefs({ armedMoonPhaseAt: [new Date('2026-05-19T09:00:00').toISOString()] })
    expect(
      canFireNow(sameDay, 'newInsight', tuesdayMidday, unrecordedPastPhaseTimes(sameDay, tuesdayMidday)),
    ).toEqual({ allowed: false, reason: 'daily-cap' })
  })

  it('Given a missed phase notice, should drop phase candidates that day and count it toward the week', () => {
    const prefs = armedPrefs({ armedMoonPhaseAt: [pastPhase.toISOString(), new Date('2026-05-19T09:00:00').toISOString()] })
    const kept = withinSharedWeeklyBudget(
      prefs,
      [{ at: new Date('2026-05-19T20:00:00') }, { at: new Date('2026-05-21T09:00:00') }],
      tuesdayMidday,
    )
    expect(kept).toEqual([])
  })

  it('Given the app saw the phase notice, should record it once and remove it from the armed list', () => {
    const recorded = recordFiredInPrefs(armedPrefs(), tuesdayMidday, 'moonPhase')
    expect(recorded.armedMoonPhaseAt).toEqual([])
    expect(recorded.firedThisWeek).toBe(1)
  })

  it('Given old stored armed times, should prune last week and drop future times on cancel', () => {
    const prefs = enabledPrefs({
      armedMoonPhaseAt: [
        new Date('2026-05-10T09:00:00').toISOString(),
        pastPhase.toISOString(),
        new Date('2026-05-22T09:00:00').toISOString(),
      ],
    })
    expect(withoutFutureArmedPhaseTimes(prefs, tuesdayMidday).armedMoonPhaseAt).toEqual([
      pastPhase.toISOString(),
    ])
  })

  it('Given prefs without the armed field, should treat nothing as missed', () => {
    expect(unrecordedPastPhaseTimes(enabledPrefs(), tuesdayMidday)).toEqual([])
  })
})
