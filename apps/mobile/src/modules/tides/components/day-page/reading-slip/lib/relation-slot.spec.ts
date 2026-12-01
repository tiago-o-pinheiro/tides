import { describe, expect, it } from 'vitest'
import { relationSlotOf } from './relation-slot'

const t = (key: string) => key

const ECHO = {
  text: 'Otra vez la reunión.',
  moodEntryId: 'old',
  localDayKey: '2026-10-01',
  lead: 'Hace dos semanas.',
  after: 1,
}

describe('[relationSlotOf]', () => {
  it('Given no echo, should hold no slot', () => {
    expect(relationSlotOf(undefined, t)).toBeNull()
  })

  it('Given an echo, should hold one dated well and no connector', () => {
    const slot = relationSlotOf(ECHO, t)

    expect(slot?.wells).toHaveLength(1)
    expect(slot?.wells[0]?.quote).toBe(ECHO.text)
    expect(slot?.wells[0]?.entryId).toBe(ECHO.moodEntryId)
    expect(slot?.wells[0]?.date).toContain('journey.date.weekday.short.4')
    expect(slot?.connector).toBeNull()
  })
})
