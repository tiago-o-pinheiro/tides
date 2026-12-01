import { describe, expect, it } from 'vitest'
import { dayReadingStateOf } from './day-reading-state'

const READING = { title: 'La reunión que no termina', paragraphs: ['Hablas de la reunión.'], question: null }

const base = {
  safety: false,
  reading: null,
  pending: false,
  reflectionsEnabled: true,
  awaitingReading: true,
}

describe('[dayReadingStateOf]', () => {
  it('Given a safety concern, should carry the support copy whatever else arrived', () => {
    expect(dayReadingStateOf({ ...base, safety: true, reading: READING }).kind).toBe('support')
  })

  it('Given a reading, should show it', () => {
    expect(dayReadingStateOf({ ...base, reading: READING })).toEqual({ kind: 'reading', reading: READING })
  })

  it('Given a fresh save and no reading yet, should wait', () => {
    expect(dayReadingStateOf(base).kind).toBe('waiting')
  })

  it('Given an entry only kept on the phone, should say the reading comes with the connection', () => {
    expect(dayReadingStateOf({ ...base, pending: true }).kind).toBe('offline')
  })

  it('Given AI reflections off, should only confirm the save, even offline', () => {
    expect(dayReadingStateOf({ ...base, reflectionsEnabled: false }).kind).toBe('off')
    expect(dayReadingStateOf({ ...base, reflectionsEnabled: false, pending: true }).kind).toBe('off')
  })

  it('Given an older day that never had a reading, should promise nothing', () => {
    expect(dayReadingStateOf({ ...base, awaitingReading: false }).kind).toBe('none')
  })
})
