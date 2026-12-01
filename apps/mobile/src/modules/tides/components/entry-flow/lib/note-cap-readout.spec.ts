import { describe, expect, it } from 'vitest'
import { APPROACHING_GLYPH, AT_CAP_GLYPH, noteCapReadoutOf } from './note-cap-readout'

const FIVE_HUNDRED = 500

describe('[noteCapReadoutOf]', () => {
  it('Given room to spare, should show nothing and say nothing', () => {
    expect(noteCapReadoutOf(449, FIVE_HUNDRED)).toEqual({
      visible: false,
      glyph: APPROACHING_GLYPH,
      accessibilityKey: undefined,
    })
  })

  it('Given the last tenth of the room, should show the approaching mark and say the limit is near', () => {
    expect(noteCapReadoutOf(450, FIVE_HUNDRED)).toEqual({
      visible: true,
      glyph: APPROACHING_GLYPH,
      accessibilityKey: 'entry.note.nearing-limit',
    })
  })

  it('Given the limit, should show the full mark and say the page is full', () => {
    expect(noteCapReadoutOf(FIVE_HUNDRED, FIVE_HUNDRED)).toEqual({
      visible: true,
      glyph: AT_CAP_GLYPH,
      accessibilityKey: 'entry.note.at-limit',
    })
  })
})
