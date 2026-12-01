import { describe, it, expect } from 'vitest'
import {
  selectDailySkyEvent,
  selectAnticipationEvent,
} from './select-daily-sky-event'
import {
  selectDailySkyNote,
  selectAnticipation,
  type SkyNoteFamily,
} from './select-daily-sky-note'
import { getSignWindow } from './get-sign-window'
import { civilDayWindow, isWithinWindow } from './local-civil-day'

const ALL_FAMILIES: readonly SkyNoteFamily[] = [
  'lunation',
  'mercury-station',
  'sun-ingress',
  'quarter-moon',
  'inner-planet-ingress',
  'moon-ingress',
  'sky-aspect',
  'moon-passage',
]

describe('[selectDailySkyEvent] — the ladder', () => {
  it('Given the 2024-01-11 new moon, should select the lunation family', () => {
    const { event } = selectDailySkyEvent('2024-01-11', 'UTC')!
    expect(event.family).toBe('lunation')
    if (event.family === 'lunation') {
      expect(event.event).toBe('new')
      expect(event.moonSign).toBe('Capricorn')
      expect(event.isEclipse).toBe(false)
    }
  })

  it('Given the 2024-01-25 full moon that also carries a moon sign-crossing, the lunation outranks the moon-ingress', () => {
    const window = civilDayWindow('2024-01-25', 'UTC')
    const moonWindow = getSignWindow('moon', window.anchor, { refineToleranceMs: 15 * 60 * 1000 })
    const ingressInDay =
      (moonWindow.windowStart !== null && isWithinWindow(new Date(moonWindow.windowStart), window)) ||
      (moonWindow.windowEnd !== null && isWithinWindow(new Date(moonWindow.windowEnd), window))
    expect(ingressInDay).toBe(true)

    const { event } = selectDailySkyEvent('2024-01-25', 'UTC')!
    expect(event.family).toBe('lunation')
  })

  it('Given the 2024-01-18 first quarter, should select the quarter-moon family', () => {
    const { event } = selectDailySkyEvent('2024-01-18', 'UTC')!
    expect(event.family).toBe('quarter-moon')
    if (event.family === 'quarter-moon') expect(event.quarter).toBe('first')
  })

  it('Given the 2024-02-02 last quarter, should select the quarter-moon family', () => {
    const { event } = selectDailySkyEvent('2024-02-02', 'UTC')!
    expect(event.family).toBe('quarter-moon')
    if (event.family === 'quarter-moon') expect(event.quarter).toBe('last')
  })

  it('Given the 2026-02-26 Mercury station retrograde, should select mercury-station rx', () => {
    const { event } = selectDailySkyEvent('2026-02-26', 'UTC')!
    expect(event.family).toBe('mercury-station')
    if (event.family === 'mercury-station') expect(event.direction).toBe('rx')
  })

  it('Given the 2026-03-21 Mercury station direct, should select mercury-station direct', () => {
    const { event } = selectDailySkyEvent('2026-03-21', 'UTC')!
    expect(event.family).toBe('mercury-station')
    if (event.family === 'mercury-station') expect(event.direction).toBe('direct')
  })

  it('Given the 2024-01-20 Sun ingress into Aquarius, should select sun-ingress', () => {
    const { event } = selectDailySkyEvent('2024-01-20', 'UTC')!
    expect(event.family).toBe('sun-ingress')
    if (event.family === 'sun-ingress') expect(event.sign).toBe('Aquarius')
  })

  it('Given the 2024-01-05 Moon ingress into Scorpio, should select moon-ingress', () => {
    const { event } = selectDailySkyEvent('2024-01-05', 'UTC')!
    expect(event.family).toBe('moon-ingress')
    if (event.family === 'moon-ingress') expect(event.sign).toBe('Scorpio')
  })

  it('Given the 2024-02-22 Mars–Venus conjunction, should fall to sky-aspect (meeting)', () => {
    const { event } = selectDailySkyEvent('2024-02-22', 'UTC')!
    expect(event.family).toBe('sky-aspect')
    if (event.family === 'sky-aspect') {
      expect(event.aspectFamily).toBe('meeting')
      expect(event.planetA).toBe('mars')
      expect(event.planetB).toBe('venus')
    }
  })

  it('Given a quiet sky (2024-01-15), should fall through to moon-passage', () => {
    const { event } = selectDailySkyEvent('2024-01-15', 'UTC')!
    expect(event.family).toBe('moon-passage')
    if (event.family === 'moon-passage') {
      expect(event.tide === 'waxing' || event.tide === 'waning').toBe(true)
    }
  })

  it('Given a known eclipse-grade new moon (2024-04-08), should flag isEclipse', () => {
    const { event } = selectDailySkyEvent('2024-04-08', 'UTC')!
    expect(event.family).toBe('lunation')
    if (event.family === 'lunation') expect(event.isEclipse).toBe(true)
  })

  it('Given the same input, should be deterministic', () => {
    const a = selectDailySkyEvent('2024-02-22', 'UTC')!
    const b = selectDailySkyEvent('2024-02-22', 'UTC')!
    expect(a).toEqual(b)
  })
})

describe('[selectDailySkyEvent] — timezone bucketing', () => {
  it('A Moon ingress at ~01:31 UTC on 2024-01-10 buckets to that day in Madrid and the prior day in Sao Paulo, into the same sign', () => {
    const madrid = selectDailySkyEvent('2024-01-10', 'Europe/Madrid')!.event
    const saoPaulo = selectDailySkyEvent('2024-01-09', 'America/Sao_Paulo')!.event
    expect(madrid.family).toBe('moon-ingress')
    expect(saoPaulo.family).toBe('moon-ingress')
    if (madrid.family === 'moon-ingress' && saoPaulo.family === 'moon-ingress') {
      expect(madrid.sign).toBe('Capricorn')
      expect(saoPaulo.sign).toBe('Capricorn')
      const gap = Math.abs(new Date(madrid.instant).getTime() - new Date(saoPaulo.instant).getTime())
      expect(gap).toBeLessThanOrEqual(15 * 60 * 1000)
    }
  })

  it('The complementary local days do not carry that ingress (no double-counting)', () => {
    expect(selectDailySkyEvent('2024-01-09', 'Europe/Madrid')!.event.family).not.toBe('moon-ingress')
    expect(selectDailySkyEvent('2024-01-10', 'America/Sao_Paulo')!.event.family).not.toBe('moon-ingress')
  })
})

describe('[selectDailySkyNote] — selection shape and variant rotation', () => {
  it('Builds an eventKey of the form family:token@dayKey and carries glyphs', () => {
    const note = selectDailySkyNote('2024-01-11', 'UTC')!
    expect(note.family).toBe('lunation')
    expect(note.eventKey).toBe('lunation:new@2024-01-11')
    expect(note.glyphs.planet).toBe('moon')
    expect(note.glyphs.phase).toBe('new')
    expect(note.variables.moonSign).toBe('Capricorn')
  })

  it('Is render-stable: same day, same note', () => {
    expect(selectDailySkyNote('2024-01-15', 'UTC')!).toEqual(selectDailySkyNote('2024-01-15', 'UTC')!)
  })

  it('Consecutive same-family days never pick the same variant (pool >= 2)', () => {
    const a = selectDailySkyNote('2024-01-08', 'UTC')!
    const b = selectDailySkyNote('2024-01-09', 'UTC')!
    expect(a.family).toBe('moon-passage')
    expect(b.family).toBe('moon-passage')
    expect(a.variantIndex).not.toBe(b.variantIndex)
  })

  it('Sun-containing meeting aspects rotate only over the reduced pool {0, 2}, never 1', () => {
    const mercurySun = selectDailySkyNote('2024-02-28', 'UTC')!
    const venusSun = selectDailySkyNote('2024-06-04', 'UTC')!
    expect(mercurySun.family).toBe('sky-aspect')
    expect(venusSun.family).toBe('sky-aspect')
    expect(mercurySun.variables.planetB).toBe('sun')
    expect(venusSun.variables.planetB).toBe('sun')
    expect([0, 2]).toContain(mercurySun.variantIndex)
    expect([0, 2]).toContain(venusSun.variantIndex)
    expect(mercurySun.variantIndex).not.toBe(venusSun.variantIndex)
  })

  it('A non-Sun meeting aspect uses the full pool (index may be any of 0..2)', () => {
    const marsVenus = selectDailySkyNote('2024-02-22', 'UTC')!
    expect(marsVenus.family).toBe('sky-aspect')
    expect(marsVenus.variables.planetB).not.toBe('sun')
    expect(marsVenus.variantIndex).toBeGreaterThanOrEqual(0)
    expect(marsVenus.variantIndex).toBeLessThanOrEqual(2)
  })
})

describe('[selectAnticipation] — eligibility filter', () => {
  it('Given tomorrow is a Moon ingress, should speak it', () => {
    const anticip = selectAnticipation('2024-01-04', 'UTC')
    expect(anticip?.family).toBe('moon-ingress')
    expect(anticip?.dayKey).toBe('2024-01-05')
  })

  it('Given tomorrow is a Sun ingress, should speak it', () => {
    const anticip = selectAnticipation('2024-01-19', 'UTC')
    expect(anticip?.family).toBe('sun-ingress')
  })

  it('Given tomorrow is a plain new moon, should speak it', () => {
    const anticip = selectAnticipation('2024-01-10', 'UTC')
    expect(anticip?.family).toBe('lunation')
    expect(anticip?.variables.isEclipse).toBe('false')
  })

  it('Given tomorrow is an eclipse lunation, should speak the plain variant (isEclipse forced false)', () => {
    const daily = selectDailySkyEvent('2024-04-08', 'UTC')!.event
    expect(daily.family).toBe('lunation')
    if (daily.family === 'lunation') expect(daily.isEclipse).toBe(true)

    const anticip = selectAnticipation('2024-04-07', 'UTC')
    expect(anticip?.family).toBe('lunation')
    expect(anticip?.variables.isEclipse).toBe('false')
  })

  it('Given tomorrow is a Mercury station, should never announce the station (co-occurring eligible event may speak)', () => {
    const anticip = selectAnticipation('2026-02-25', 'UTC')
    expect(anticip?.family).not.toBe('mercury-station')
  })

  it('Given tomorrow is a tension/meeting sky-aspect with no eligible event, should stay silent', () => {
    expect(selectAnticipation('2024-02-21', 'UTC')).toBeNull()
  })

  it('Given tomorrow is a quiet moon-passage day, should stay silent', () => {
    expect(selectAnticipation('2024-01-14', 'UTC')).toBeNull()
  })

  it('The anticipation ladder never yields an ineligible family directly', () => {
    const ineligible: SkyNoteFamily[] = ['mercury-station', 'quarter-moon', 'sky-aspect', 'moon-passage']
    for (let i = 0; i < 30; i++) {
      const dayKey = new Date(Date.UTC(2024, 0, 1) + i * 86_400_000).toISOString().slice(0, 10)
      const event = selectAnticipationEvent(dayKey, 'UTC')
      if (event !== null) {
        expect(ineligible).not.toContain(event.event.family)
      }
    }
  }, 30_000)
})

describe('[selectDailySkyEvent] — ladder totality', () => {
  it('Every day over a multi-week span yields exactly one selection from the eight families', () => {
    for (let i = 0; i < 45; i++) {
      const dayKey = new Date(Date.UTC(2024, 0, 1) + i * 86_400_000).toISOString().slice(0, 10)
      const { event } = selectDailySkyEvent(dayKey, 'UTC')!
      expect(ALL_FAMILIES).toContain(event.family)
    }
  }, 60_000)
})
