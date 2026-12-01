import { describe, expect, it } from 'vitest'
import {
  SUPPRESSED_COPY,
  hiddenBucketsNote,
  readSplit,
  shownCount,
  sumShown,
} from './suppression'

const shown = (count: number) => ({ suppressed: false as const, count })
const hidden = { suppressed: true as const }

describe('[suppression rendering]', () => {
  it('Given a suppressed value, should expose no count to render', () => {
    expect(shownCount(hidden)).toBeNull()
    expect(shownCount(shown(0))).toBe(0)
    expect(shownCount(shown(12))).toBe(12)
  })

  it('Given every part of a split is shown, should keep the parts and their total', () => {
    expect(
      readSplit([
        { key: 'confirm', value: shown(8) },
        { key: 'reject', value: shown(5) },
      ]),
    ).toEqual({
      visible: true,
      parts: [
        { key: 'confirm', count: 8 },
        { key: 'reject', count: 5 },
      ],
      total: 13,
    })
  })

  it('Given one part of a split is suppressed, should hide the whole split so no part can be subtracted out', () => {
    expect(
      readSplit([
        { key: 'confirm', value: shown(40) },
        { key: 'reject', value: hidden },
        { key: 'open', value: shown(9) },
      ]),
    ).toEqual({ visible: false })
  })

  it('Given a series with hidden buckets, should total only the shown ones and count the hidden', () => {
    expect(sumShown([shown(400), hidden, shown(502), hidden])).toEqual({
      total: 902,
      hiddenCount: 2,
    })
    expect(sumShown([])).toEqual({ total: 0, hiddenCount: 0 })
  })

  it('Given how many buckets are hidden, should say they are left out of the total, or say nothing', () => {
    const weeks = { one: 'week', other: 'weeks' }
    expect(hiddenBucketsNote(0, weeks)).toBeNull()
    expect(hiddenBucketsNote(1, weeks)).toBe(
      'The hatched week is hidden and left out of the total.',
    )
    expect(hiddenBucketsNote(3, weeks)).toBe(
      'The 3 hatched weeks are hidden and left out of the total.',
    )
  })

  it('Given each hidden look, should read as held back on purpose and name the threshold', () => {
    expect(SUPPRESSED_COPY.stat).toEqual({ text: 'Fewer than 5', note: 'Shown from 5 people' })
    expect(SUPPRESSED_COPY.row.text).toBe('Hidden, fewer than 5 people')
    expect(SUPPRESSED_COPY.split.note).toBe('One part comes from fewer than 5 people.')
  })
})
