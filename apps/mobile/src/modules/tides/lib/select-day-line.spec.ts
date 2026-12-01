import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { selectDayLine, type DayLineInput } from './select-day-line'

const NOW = new Date(2026, 9, 15, 17, 30)

const localInstant = (day: number, hour: number): string =>
  new Date(2026, 9, day, hour, 0).toISOString()

const entry = (
  id: string,
  capturedAt: string,
  reflection: string,
  safetyFlag?: boolean,
): Models.MoodEntry => ({
  id,
  userId: 'u1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'bien',
  reflection,
  capturedAt,
  createdAt: capturedAt,
  updatedAt: capturedAt,
  ...(safetyFlag === undefined ? {} : { safetyFlag }),
})

const YESTERDAY = entry(
  'yesterday',
  localInstant(14, 21),
  'Paseo largo con Bruno por el parque. Hacía días que no me reía tanto.',
)
const TODAY = entry('today', localInstant(15, 9), 'Hoy, despacio.')
const THREE_DAYS_AGO = entry('older', localInstant(12, 22), 'Otro día.')
const KEPT: Models.KeptThread = {
  id: 'thread-1', label: 'Pedir ayuda con las actas', sourceEntryId: YESTERDAY.id,
  chosenAt: localInstant(14, 22),
}

const dial = (overrides: Partial<DayLineInput> = {}): DayLineInput => ({
  held: false,
  safetyConcern: false,
  termsReadOnly: false,
  firstCheckinSaved: true,
  entries: [YESTERDAY, THREE_DAYS_AGO],
  now: NOW,
  ...overrides,
})

const held = (overrides: Partial<DayLineInput> = {}): DayLineInput =>
  dial({ held: true, entries: [TODAY, YESTERDAY], ...overrides })

describe('[selectDayLine] choosing the word', () => {
  it('Given an entry yesterday, should quote the last sentence of what was written', () => {
    expect(selectDayLine(dial())).toEqual({
      kind: 'yesterday',
      entryId: 'yesterday',
      quote: 'Hacía días que no me reía tanto.',
    })
  })

  it('Given no check-in saved on this phone yet, should say the day is not kept before anything else', () => {
    expect(selectDayLine(dial({ firstCheckinSaved: false }))).toEqual({ kind: 'first-run' })
  })

  it('Given the Terms are read-only, should never ask for a hold that cannot save', () => {
    expect(selectDayLine(dial({ firstCheckinSaved: false, termsReadOnly: true }))).toEqual({
      kind: 'yesterday',
      entryId: 'yesterday',
      quote: 'Hacía días que no me reía tanto.',
    })
  })

  it('Given the last entry is older than yesterday, should say nothing rather than call it yesterday', () => {
    expect(selectDayLine(dial({ entries: [THREE_DAYS_AGO] }))).toBeNull()
  })

  it('Given yesterday was a mood with no words, should say nothing', () => {
    expect(selectDayLine(dial({ entries: [entry('mute', localInstant(14, 20), '')] }))).toBeNull()
  })

  it('Given yesterday\'s entry raised a safety concern, should never quote it back', () => {
    expect(
      selectDayLine(
        dial({ entries: [entry('flagged', localInstant(14, 23), 'No puedo más.', true)] }),
      ),
    ).toBeNull()
  })

  it('Given the entries are not known yet, should say nothing', () => {
    expect(selectDayLine(dial({ entries: null }))).toBeNull()
  })

  it('Given entries out of order, should take the newest one before today', () => {
    expect(selectDayLine(dial({ entries: [THREE_DAYS_AGO, YESTERDAY] }))).toMatchObject({
      entryId: 'yesterday',
    })
  })

  it('Given no entry before today, should never claim the first day before a save', () => {
    expect(selectDayLine(dial({ entries: [] }))).toBeNull()
  })
})

describe('[selectDayLine] after the save', () => {
  it('Given the first entry ever was just saved, should close the first day', () => {
    expect(selectDayLine(held({ entries: [TODAY] }))).toEqual({ kind: 'first-day' })
  })

  it('Given the first entry was saved but the list does not hold it yet, should still close the first day', () => {
    expect(selectDayLine(held({ entries: [] }))).toEqual({ kind: 'first-day' })
  })

  it('Given earlier entries exist, should leave the line empty instead of quoting yesterday', () => {
    expect(selectDayLine(held())).toBeNull()
  })

  it('Given the entries are not known, should not guess that this is the first day', () => {
    expect(selectDayLine(held({ entries: null }))).toBeNull()
  })

  it('Given today weighs, should leave the line empty', () => {
    expect(selectDayLine(held({ entries: [TODAY], safetyConcern: true }))).toBeNull()
  })

  it('Given the Terms are read-only, should treat the settled dial as unsaved', () => {
    expect(selectDayLine(held({ entries: [TODAY], termsReadOnly: true }))).toBeNull()
  })

  it('Given a first check-in that was never marked on this phone, should still not ask for a hold once saved', () => {
    expect(selectDayLine(held({ firstCheckinSaved: false }))).toBeNull()
  })
})

describe('[selectDayLine] kept threads', () => {
  it('keeps the first-run line ahead of a kept thread', () => {
    expect(selectDayLine(dial({ firstCheckinSaved: false, keptThread: KEPT }))).toEqual({ kind: 'first-run' })
  })

  it('keeps the first-day arrival ahead of a kept thread', () => {
    expect(selectDayLine(held({ entries: [TODAY], keptThread: KEPT }))).toEqual({ kind: 'first-day' })
  })

  it('shows an earlier thread ahead of yesterday, even while today is held', () => {
    for (const input of [dial(), held()]) {
      expect(selectDayLine({ ...input, keptThread: KEPT })).toEqual({ kind: 'open', thread: KEPT })
    }
  })

  it('shows the next-time line on the local day the thread was chosen', () => {
    const thread = { ...KEPT, chosenAt: localInstant(15, 0) }
    expect(selectDayLine(dial({ keptThread: thread }))).toEqual({ kind: 'kept-today', thread })
  })

  it('D2 shows the open line when today was written without resuming, including a thread chosen today', () => {
    const thread = { ...KEPT, chosenAt: localInstant(15, 10) }
    expect(selectDayLine(held({ keptThread: thread }))).toEqual({ kind: 'open', thread })
    expect(selectDayLine(dial({ entries: null, todayEntryId: TODAY.id, keptThread: thread }))).toEqual({ kind: 'open', thread })
  })

  it('does not treat the source entry as a separate unresumed entry', () => {
    const thread = { ...KEPT, sourceEntryId: TODAY.id, chosenAt: localInstant(15, 10) }
    expect(selectDayLine(held({ keptThread: thread, todayEntryId: TODAY.id }))).toEqual({ kind: 'kept-today', thread })
  })

  it('switches a newly chosen thread to open at local midnight', () => {
    const thread = { ...KEPT, chosenAt: localInstant(15, 23) }
    expect(selectDayLine(dial({ keptThread: thread, now: new Date(2026, 9, 16, 0) }))).toEqual({ kind: 'open', thread })
  })

  it.each([14, 15])('safety hides a thread chosen on day %s', (day) => {
    expect(selectDayLine(dial({ safetyConcern: true, keptThread: { ...KEPT, chosenAt: localInstant(day, 22) } }))).toBeNull()
  })

  it('falls back to the old priority when the active thread is null', () => {
    expect(selectDayLine(dial({ keptThread: null }))).toEqual(selectDayLine(dial()))
  })
})
