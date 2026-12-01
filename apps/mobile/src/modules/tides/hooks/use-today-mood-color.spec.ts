import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const CURRENT_LOCALE_MOOD_WORDS = ['w0', 'w1', 'w2', 'w3', 'w4']

vi.mock('../../../common/components', () => ({}))

vi.mock('../../language', () => ({
  useTranslate: () => (key: string) => {
    const match = /^today\.mood\.(\d)$/.exec(key)
    return match ? CURRENT_LOCALE_MOOD_WORDS[Number(match[1])] : key
  },
}))

import { useTodayMoodColor } from './use-today-mood-color'

type Args = Parameters<typeof useTodayMoodColor>[0]
type Result = ReturnType<typeof useTodayMoodColor>

const renderHook = (args: Args): Result => {
  let captured: Result | undefined
  const Probe = () => {
    captured = useTodayMoodColor(args)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  if (!captured) throw new Error('useTodayMoodColor did not render')
  return captured
}

describe('[useTodayMoodColor]', () => {
  it('Given a held entry whose descriptor is stale from a previously-selected language, should render the current-locale word for its moodSlot, not the stored text', () => {
    const { moodWord } = renderHook({
      mood: null,
      heldDescriptor: 'inquieto',
      heldMoodSlot: 3,
    })
    expect(moodWord).toBe('w3')
    expect(moodWord).not.toBe('inquieto')
  })

  it('Given a held entry whose descriptor is stale from a previously-selected language, should colour the orb from its moodSlot, not fall back to the neutral default', () => {
    const { moodColorIdx } = renderHook({
      mood: null,
      heldDescriptor: 'inquieto',
      heldMoodSlot: 3,
    })
    expect(moodColorIdx).toBe(0)
  })

  it('Given a held legacy entry with no moodSlot and an unrecognised descriptor, should still render the stored descriptor rather than nothing', () => {
    const { moodWord, moodColorIdx } = renderHook({
      mood: null,
      heldDescriptor: 'a raw legacy word no dictionary knows',
      heldMoodSlot: null,
    })
    expect(moodWord).toBe('a raw legacy word no dictionary knows')
    expect(moodColorIdx).toBe(2)
  })

  it('Given a held legacy entry with no moodSlot but a descriptor that matches another locale, should still resolve the current-locale word and colour via the cross-locale lookup', () => {
    const { moodWord, moodColorIdx } = renderHook({
      mood: null,
      heldDescriptor: 'inquieto',
      heldMoodSlot: null,
    })
    expect(moodWord).toBe('w3')
    expect(moodColorIdx).toBe(0)
  })

  it('Given the dial is not held, should derive the word and colour from the live selection index', () => {
    const { moodWord, moodColorIdx } = renderHook({
      mood: 3,
      heldDescriptor: undefined,
      heldMoodSlot: undefined,
    })
    expect(moodWord).toBe('w3')
    expect(moodColorIdx).toBe(0)
  })
})
