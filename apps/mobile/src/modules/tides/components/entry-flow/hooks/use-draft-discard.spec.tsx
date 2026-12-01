import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useState } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
vi.mock('react-native', () => ({ Platform: { OS: 'ios' }, StyleSheet: { create: (styles: unknown) => styles } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

import { duration } from '@tides/styleguide'
import type { ComposerValues } from '../lib/composer-seed'
import type { ComposerPage } from './use-composer-values'
import { useDraftDiscard } from './use-draft-discard'

type Discard = ReturnType<typeof useDraftDiscard>

const BASELINE: ComposerValues = { step: 2, mood: 1, intensity: 3, note: 'the sea' }
const TYPED: ComposerValues = { step: 2, mood: 4, intensity: 0, note: 'the sea, later' }
const ENTRY = { id: 'entry-1' } as ComposerPage['entry']

const harness = (editing: boolean) => {
  const update = vi.fn()
  const setHasDraft = vi.fn()
  const clear = vi.fn()
  let hook!: Discard
  let renderer!: TestRenderer.ReactTestRenderer
  let showValues!: (values: ComposerValues) => void
  const Probe = () => {
    const [values, setValues] = useState(TYPED)
    showValues = setValues
    hook = useDraftDiscard({
      page: { entry: editing ? ENTRY : null, baseline: BASELINE, restored: true, joined: null, carried: [] },
      values,
      update: (patch) => {
        update(patch)
        setValues((current) => ({ ...current, ...patch }))
      },
      setHasDraft,
      clear,
    })
    return null
  }
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return {
    current: () => hook,
    update,
    setHasDraft,
    clear,
    discard: () => act(() => hook.discard()),
    undo: () => act(() => hook.undo()),
    show: (values: ComposerValues) => act(() => showValues(values)),
    unmount: () => act(() => renderer.unmount()),
  }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('[useDraftDiscard]', () => {
  it('Given "Delete draft" on a new entry, should empty the page, keep the mood and intensity, and leave the store alone', () => {
    const draft = harness(false)

    draft.discard()

    expect(draft.update).toHaveBeenCalledWith({ mood: 4, intensity: 0, note: '' })
    expect(draft.setHasDraft).toHaveBeenCalledWith(false)
    expect(draft.clear).not.toHaveBeenCalled()
    expect(draft.current().undoable).toBe(true)
  })

  it('Given undo, should restore the exact text and never delete the stored draft', () => {
    const draft = harness(false)
    draft.discard()

    draft.undo()
    act(() => { vi.advanceTimersByTime(duration.threadUndoHold) })

    expect(draft.update).toHaveBeenLastCalledWith({ mood: 4, intensity: 0, note: 'the sea, later' })
    expect(draft.setHasDraft).toHaveBeenLastCalledWith(true)
    expect(draft.clear).not.toHaveBeenCalled()
    expect(draft.current().undoable).toBe(false)
  })

  it('Given the window closes, should commit the deletion', () => {
    const draft = harness(false)
    draft.discard()

    act(() => { vi.advanceTimersByTime(duration.threadUndoHold) })

    expect(draft.clear).toHaveBeenCalledTimes(1)
    expect(draft.current().undoable).toBe(false)
  })

  it('Given the person writes again, should commit the deletion at once', () => {
    const draft = harness(false)
    draft.discard()

    draft.show({ ...TYPED, note: 'new' })

    expect(draft.clear).toHaveBeenCalledTimes(1)
  })

  it('Given the person leaves, should commit the deletion at once', () => {
    const draft = harness(false)
    draft.discard()

    draft.unmount()

    expect(draft.clear).toHaveBeenCalledTimes(1)
  })

  it('Given "Delete draft" on an edit, should return to the entry as saved, and undo should bring the draft back', () => {
    const draft = harness(true)

    draft.discard()
    expect(draft.update).toHaveBeenLastCalledWith({ mood: 1, intensity: 3, note: 'the sea' })

    draft.undo()
    expect(draft.update).toHaveBeenLastCalledWith({ mood: 4, intensity: 0, note: 'the sea, later' })
  })
})
