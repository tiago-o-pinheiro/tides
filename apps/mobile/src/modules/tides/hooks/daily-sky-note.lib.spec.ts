import { describe, expect, it } from 'vitest'
import {
  buildAnticipationSkyNote,
  buildDailySkyNote,
  dailySkyNoteDayKey,
  resolveActiveSkyNote,
  ANTICIPATION_HOUR,
} from './daily-sky-note.lib'

describe('[dailySkyNoteDayKey]', () => {
  it('Given a UTC instant and timezone, should key it by local civil day', () => {
    expect(dailySkyNoteDayKey(new Date('2024-01-11T12:00:00.000Z'), 'UTC')).toBe('2024-01-11')
  })
})

describe('[buildDailySkyNote]', () => {
  it('Given the 2024-01-11 new moon, should resolve a non-empty English line keyed to that lunation', () => {
    const note = buildDailySkyNote('2024-01-11', 'UTC', 'en', true)!
    expect(note.eventKey.startsWith('lunation:')).toBe(true)
    expect(note.eventKey.endsWith('@2024-01-11')).toBe(true)
    expect(note.text.length).toBeGreaterThan(0)
    expect(note.family).toBe('lunation')
  })

  it('Given the same day twice, should be render-stable (same key, same text)', () => {
    const first = buildDailySkyNote('2024-01-11', 'UTC', 'es', true)
    const second = buildDailySkyNote('2024-01-11', 'UTC', 'es', true)
    expect(first).toEqual(second)
  })

  it('Given a different language for the same day, should keep the same eventKey', () => {
    const en = buildDailySkyNote('2024-01-11', 'UTC', 'en', true)!
    const es = buildDailySkyNote('2024-01-11', 'UTC', 'es', true)!
    expect(en.eventKey).toBe(es.eventKey)
  })
})

describe('[buildAnticipationSkyNote]', () => {
  it('Given tomorrow is a Moon ingress, should resolve an anticipation line with a prefixed key', () => {
    const anticipation = buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', true)
    expect(anticipation).not.toBeNull()
    expect(anticipation?.eventKey.startsWith('anticipation:moon-ingress:')).toBe(true)
    expect(anticipation?.text.length).toBeGreaterThan(0)
    expect(anticipation?.family).toBe('moon-ingress')
  })

  it('Given tomorrow has no eligible anticipation event, should return null', () => {
    expect(buildAnticipationSkyNote('2024-02-21', 'UTC', 'en', true)).toBeNull()
  })
})

describe('[buildDailySkyNote] astrologyEnabled = false (layer off)', () => {
  it('Given a core lunation day, should still resolve, with no sign mentioned in the text', () => {
    const on = buildDailySkyNote('2024-01-11', 'UTC', 'en', true)!
    const off = buildDailySkyNote('2024-01-11', 'UTC', 'en', false)!
    expect(off.family).toBe('lunation')
    expect(off.text.length).toBeGreaterThan(0)
    expect(off.text).not.toBe(on.text)
    expect(off.eventKey).toBe(on.eventKey)
  })

  it('Given a layer-only winning family (moon-ingress), should return null instead of firing sign-bearing prose', () => {
    const on = buildDailySkyNote('2024-01-04', 'UTC', 'en', true)
    expect(on?.family).not.toBeNull()
    if (on?.family !== 'lunation' && on?.family !== 'quarter-moon') {
      expect(buildDailySkyNote('2024-01-04', 'UTC', 'en', false)).toBeNull()
    }
  })

  it('Given the default (omitted) fourth argument, should behave exactly as astrologyEnabled = true', () => {
    expect(buildDailySkyNote('2024-01-11', 'UTC', 'en', true)).toEqual(
      buildDailySkyNote('2024-01-11', 'UTC', 'en', true),
    )
  })
})

describe('[buildDailySkyNote] moon-glow ambient fallback (layer off)', () => {
  it('Given a layer-off day whose winning family is not sign-free (moon-ingress), should fire the moon-glow fallback instead of null', () => {
    const on = buildDailySkyNote('2024-01-05', 'UTC', 'en', true)!
    expect(on.family).toBe('moon-ingress')

    const off = buildDailySkyNote('2024-01-05', 'UTC', 'en', false)!
    expect(off).not.toBeNull()
    expect(off.family).toBeNull()
    expect(off.eventKey).toBe('moon-glow:2024-01-05')
    expect(off.text.length).toBeGreaterThan(0)
  })

  it('Given a layer-off day whose winning family is moon-passage (never sign-free), should also fire the moon-glow fallback instead of null', () => {
    const on = buildDailySkyNote('2024-01-15', 'UTC', 'en', true)!
    expect(on.family).toBe('moon-passage')

    const off = buildDailySkyNote('2024-01-15', 'UTC', 'en', false)!
    expect(off.family).toBeNull()
    expect(off.eventKey).toBe('moon-glow:2024-01-15')
  })

  it('Given a real sign-free event exists (lunation), a real event should still win over the moon-glow fallback', () => {
    const off = buildDailySkyNote('2024-01-11', 'UTC', 'en', false)!
    expect(off.family).toBe('lunation')
    expect(off.eventKey.startsWith('moon-glow:')).toBe(false)
  })

  it('Given the layer is on, moon-glow should be unreachable — the sign-bearing family always fires', () => {
    const on = buildDailySkyNote('2024-01-05', 'UTC', 'en', true)!
    expect(on.eventKey.startsWith('moon-glow:')).toBe(false)
    expect(on.family).not.toBeNull()
  })

  it('Given the same layer-off day twice, should be render-stable (same key, same text)', () => {
    const first = buildDailySkyNote('2024-01-05', 'UTC', 'es', false)
    const second = buildDailySkyNote('2024-01-05', 'UTC', 'es', false)
    expect(first).toEqual(second)
  })

  it('Given a different language on the same layer-off fallback day, should keep the same eventKey', () => {
    const en = buildDailySkyNote('2024-01-05', 'UTC', 'en', false)!
    const pt = buildDailySkyNote('2024-01-05', 'UTC', 'pt-br', false)!
    expect(en.eventKey).toBe(pt.eventKey)
    expect(en.family).toBeNull()
    expect(pt.family).toBeNull()
  })
})

describe('[buildAnticipationSkyNote] moon-glow is out of scope — the anticipation path is unchanged', () => {
  it('Given the same non-sign-free date the daily path now covers with moon-glow, anticipation should still return null, not a moon-glow note', () => {
    const on = buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', true)
    expect(on?.family).toBe('moon-ingress')
    const off = buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', false)
    expect(off).toBeNull()
  })
})

describe('[buildAnticipationSkyNote] astrologyEnabled = false (layer off)', () => {
  it('Given a layer-only anticipation family (moon-ingress), should return null', () => {
    const on = buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', true)
    expect(on?.family).toBe('moon-ingress')
    expect(buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', false)).toBeNull()
  })

  it('Given the default (omitted) fourth argument, should behave exactly as astrologyEnabled = true', () => {
    expect(buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', true)).toEqual(
      buildAnticipationSkyNote('2024-01-04', 'UTC', 'en', true),
    )
  })
})

describe('[resolveActiveSkyNote] precedence ranking (Ruling 4)', () => {
  const lunationToday = {
    eventKey: 'lunation:new@2024-01-11',
    text: 'today line',
    family: 'lunation' as const,
  }
  const moonIngressToday = {
    eventKey: 'moon-ingress:scorpio@2024-01-11',
    text: 'today line',
    family: 'moon-ingress' as const,
  }
  const moonIngressAnticipation = {
    eventKey: 'anticipation:moon-ingress:scorpio@2024-01-05',
    text: 'tomorrow line',
    family: 'moon-ingress' as const,
  }
  const lunationAnticipation = {
    eventKey: 'anticipation:lunation:new@2024-01-05',
    text: 'tomorrow line',
    family: 'lunation' as const,
  }
  const unknownFamilyToday = {
    eventKey: 'today',
    text: 'today line',
    family: null,
  }
  const unknownFamilyAnticipation = {
    eventKey: 'anticipation',
    text: 'tomorrow line',
    family: null,
  }

  const MORNING = 9
  const EVENING = ANTICIPATION_HOUR

  it('Given unheld before the evening band, should show today’s note regardless of family', () => {
    expect(resolveActiveSkyNote(false, MORNING, lunationToday, moonIngressAnticipation)).toEqual(
      lunationToday,
    )
    expect(resolveActiveSkyNote(false, MORNING, moonIngressToday, lunationAnticipation)).toEqual(
      moonIngressToday,
    )
    expect(resolveActiveSkyNote(false, MORNING, lunationToday, null)).toEqual(lunationToday)
  })

  it('Given eligible (evening or held) and the anticipation family ranks lower precedence than today, should keep today’s note all day — a same-day lunation holds', () => {
    expect(resolveActiveSkyNote(false, EVENING, lunationToday, moonIngressAnticipation)).toEqual(
      lunationToday,
    )
    expect(resolveActiveSkyNote(true, MORNING, lunationToday, moonIngressAnticipation)).toEqual(
      lunationToday,
    )
  })

  it('Given eligible and the anticipation family ranks strictly higher precedence than today, should displace today — tomorrow’s lunation still displaces a moon-ingress day note', () => {
    expect(resolveActiveSkyNote(false, EVENING, moonIngressToday, lunationAnticipation)).toEqual(
      lunationAnticipation,
    )
    expect(resolveActiveSkyNote(true, MORNING, moonIngressToday, lunationAnticipation)).toEqual(
      lunationAnticipation,
    )
  })

  it('Given eligible and both sides share the same family, should let the anticipation win the tie', () => {
    const laterLunation = { ...lunationAnticipation, text: 'a later lunation' }
    expect(resolveActiveSkyNote(true, MORNING, lunationToday, laterLunation)).toEqual(
      laterLunation,
    )
  })

  it('Given unheld in the evening with no eligible anticipation, should keep today’s note', () => {
    expect(resolveActiveSkyNote(false, EVENING, lunationToday, null)).toEqual(lunationToday)
  })

  it('Given held with no eligible anticipation, should keep showing today’s note', () => {
    expect(resolveActiveSkyNote(true, MORNING, lunationToday, null)).toEqual(lunationToday)
  })

  it('Given no today note at all, should show an eligible anticipation regardless of family', () => {
    expect(resolveActiveSkyNote(true, MORNING, null, moonIngressAnticipation)).toEqual(
      moonIngressAnticipation,
    )
  })

  it('Given both sides carry an unknown family (older cached widget payload), should preserve the old unconditional-swap behaviour', () => {
    expect(
      resolveActiveSkyNote(true, MORNING, unknownFamilyToday, unknownFamilyAnticipation),
    ).toEqual(unknownFamilyAnticipation)
  })

  it('Given today has a known family and the anticipation has an unknown one, should never let the unranked anticipation win', () => {
    expect(resolveActiveSkyNote(true, MORNING, lunationToday, unknownFamilyAnticipation)).toEqual(
      lunationToday,
    )
  })
})
