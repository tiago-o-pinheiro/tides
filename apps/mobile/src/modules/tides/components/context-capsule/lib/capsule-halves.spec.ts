import { describe, expect, it } from 'vitest'
import { capsuleHalvesOf, capsuleHoldsAnything } from './capsule-halves'

const PLACE = { label: 'Gràcia, Barcelona', source: 'live', freshness: 'fresh' } as const

describe('[capsuleHalvesOf]', () => {
  it('Given a mood and a place, should hold both halves', () => {
    expect(capsuleHalvesOf({ moodWord: 'inquieto', place: PLACE })).toEqual({ holdsMoodHalf: true, holdsPlaceHalf: true })
  })

  it('Given no mood word, blank or empty, should hold no mood half', () => {
    expect(capsuleHalvesOf({ moodWord: '', place: PLACE }).holdsMoodHalf).toBe(false)
    expect(capsuleHalvesOf({ moodWord: '   ', place: PLACE }).holdsMoodHalf).toBe(false)
  })

  it('Given a place being read or a question to ask, should keep the place half', () => {
    expect(capsuleHalvesOf({ moodWord: '', place: null, placePending: true }).holdsPlaceHalf).toBe(true)
    expect(capsuleHalvesOf({ moodWord: '', place: null, askPlace: () => {} }).holdsPlaceHalf).toBe(true)
  })
})

describe('[capsuleHoldsAnything]', () => {
  it('Given neither a mood nor a place, should hold nothing, so the day page drops the capsule slot', () => {
    expect(capsuleHoldsAnything({ moodWord: '', place: null })).toBe(false)
  })

  it('Given either half, should hold something', () => {
    expect(capsuleHoldsAnything({ moodWord: 'inquieto', place: null })).toBe(true)
    expect(capsuleHoldsAnything({ moodWord: '', place: PLACE })).toBe(true)
  })
})
