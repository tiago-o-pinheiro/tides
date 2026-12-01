import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { stateOfMindFor } from './state-of-mind-for'

const moment = (moodSlot: number | null, intensity: number, descriptor = 'bright'): Models.MoodEntry =>
  ({
    id: 'e1',
    userId: 'u1',
    intensity,
    moodSlot,
    descriptor,
    reflection: 'private words',
    capturedAt: '2026-10-10T20:15:00.000Z',
    createdAt: '2026-10-10T20:15:00.000Z',
    updatedAt: '2026-10-10T20:15:00.000Z',
  }) as Models.MoodEntry

const FROZEN: readonly { labels: string[]; valence: number[] }[] = [
  { labels: ['happy'], valence: [0.29, 0.29, 0.57, 0.57, 0.86] },
  { labels: ['content'], valence: [0.29, 0.29, 0.29, 0.57, 0.57] },
  { labels: [], valence: [0, 0, 0, 0, 0] },
  { labels: [], valence: [-0.29, -0.29, -0.29, -0.57, -0.57] },
  { labels: ['sad'], valence: [-0.29, -0.29, -0.57, -0.57, -0.86] },
]

const valenceAt = (slot: number, intensity: number): number =>
  stateOfMindFor(moment(slot, intensity))?.valence ?? Number.NaN

describe('[stateOfMindFor]', () => {
  it('Given every word and intensity, should match the frozen table cell by cell', () => {
    FROZEN.forEach((row, slot) => {
      row.valence.forEach((valence, index) => {
        const draft = stateOfMindFor(moment(slot, index + 1))
        expect(draft?.valence).toBe(valence)
        expect(draft?.labels).toEqual(row.labels)
        expect(draft?.kind).toBe('dailyMood')
      })
    })
  })

  it('Given a word, should never weaken as intensity rises', () => {
    for (let slot = 0; slot <= 4; slot += 1) {
      for (let intensity = 2; intensity <= 5; intensity += 1) {
        expect(Math.abs(valenceAt(slot, intensity))).toBeGreaterThanOrEqual(
          Math.abs(valenceAt(slot, intensity - 1)),
        )
      }
    }
  })

  it('Given any intensity, should order bright >= at ease > okay > restless >= sad', () => {
    for (let intensity = 1; intensity <= 5; intensity += 1) {
      expect(valenceAt(0, intensity)).toBeGreaterThanOrEqual(valenceAt(1, intensity))
      expect(valenceAt(1, intensity)).toBeGreaterThan(valenceAt(2, intensity))
      expect(valenceAt(2, intensity)).toBeGreaterThan(valenceAt(3, intensity))
      expect(valenceAt(3, intensity)).toBeGreaterThanOrEqual(valenceAt(4, intensity))
    }
  })

  it('Given the poles and the quiet words, should be antisymmetric', () => {
    for (let intensity = 1; intensity <= 5; intensity += 1) {
      expect(valenceAt(0, intensity)).toBe(-valenceAt(4, intensity))
      expect(valenceAt(1, intensity)).toBe(-valenceAt(3, intensity))
    }
  })

  it('Given a moment, should date it at capturedAt', () => {
    expect(stateOfMindFor(moment(0, 3))?.date).toEqual(new Date('2026-10-10T20:15:00.000Z'))
  })

  it('Given no moodSlot, should write nothing even when the descriptor names a word', () => {
    expect(stateOfMindFor(moment(null, 3, 'triste'))).toBeNull()
  })

  it('Given a slot or intensity out of range, should write nothing', () => {
    expect(stateOfMindFor(moment(5, 3))).toBeNull()
    expect(stateOfMindFor(moment(-1, 3))).toBeNull()
    expect(stateOfMindFor(moment(0, 0))).toBeNull()
    expect(stateOfMindFor(moment(0, 6))).toBeNull()
    expect(stateOfMindFor(moment(0, 2.5))).toBeNull()
  })

  it('Given a dream, should write nothing', () => {
    const dream = {
      id: 'd1',
      userId: 'u1',
      localDayKey: '2026-10-10',
      capturedAt: '2026-10-10T07:00:00.000Z',
      moodSlot: 0,
      descriptor: 'bright',
      text: 'a dream',
      createdAt: '2026-10-10T07:00:00.000Z',
      updatedAt: '2026-10-10T07:00:00.000Z',
    } satisfies Models.DreamEntry

    expect(stateOfMindFor(dream)).toBeNull()
  })
})
