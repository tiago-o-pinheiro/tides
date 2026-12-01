import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type ComposerValues } from '../lib/composer-seed'

const mocks = vi.hoisted(() => ({
  keep: vi.fn(),
  discard: vi.fn(),
}))

vi.mock('../lib/composer-draft-store', () => ({
  keepComposerDraft: (...args: unknown[]) => mocks.keep(...args),
  discardComposerDraft: (...args: unknown[]) => mocks.discard(...args),
}))

import { useComposerDraft } from './use-composer-draft'

type Draft = ReturnType<typeof useComposerDraft>

const BASELINE: ComposerValues = { step: 2, mood: 1, intensity: 3, note: 'the sea' }
const CHANGED: ComposerValues = { step: 2, mood: 4, intensity: 0, note: 'the sea, later' }

const ENTRY = { id: 'entry-1', capturedAt: '2026-10-25T08:00:00.000Z', reflection: 'the sea' } as Models.MoodEntry
const NOTHING_CARRIED: readonly string[] = []

type HarnessArgs = { editing: boolean; restored: boolean; carried?: readonly string[] }

const harness = ({ editing, restored, carried = NOTHING_CARRIED }: HarnessArgs) => {
  let draft!: Draft
  const Probe = ({ entry }: { entry: Models.MoodEntry | null }) => {
    draft = useComposerDraft({
      page: { entry, baseline: BASELINE, restored, joined: null, carried },
      values: CHANGED,
    })
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { entry: editing ? ENTRY : null }))
  })
  const joinTo = (entry: Models.MoodEntry) => {
    act(() => renderer.update(createElement(Probe, { entry })))
  }
  return { current: () => draft, joinTo }
}

const NEW_ENTRY = { entry: null, carriesNewEntryDraft: false, carried: NOTHING_CARRIED }
const EDIT = { entry: ENTRY, carriesNewEntryDraft: false, carried: NOTHING_CARRIED }
const JOINED = { entry: ENTRY, carriesNewEntryDraft: true, carried: NOTHING_CARRIED }

beforeEach(() => {
  mocks.keep.mockClear()
  mocks.discard.mockClear()
})

describe('[useComposerDraft]', () => {
  it('Given a restored draft, should say there is one until it is cleared', () => {
    const draft = harness({ editing: false, restored: true })

    expect(draft.current().hasDraft).toBe(true)
    act(() => draft.current().clear())
    expect(draft.current().hasDraft).toBe(false)
    expect(mocks.discard).toHaveBeenCalledWith(NEW_ENTRY)
  })

  it('Given Leave for later, should keep the values for the entry being edited', () => {
    const draft = harness({ editing: true, restored: false })

    draft.current().keep()

    expect(mocks.keep).toHaveBeenCalledWith(EDIT, CHANGED, undefined)
  })

  it('Given a page holding kept words she carried onto it, should keep the record of what it carries with the page', () => {
    const draft = harness({ editing: true, restored: true, carried: ['kept-1'] })

    draft.current().keep()

    expect(mocks.keep).toHaveBeenCalledWith({ ...EDIT, carried: ['kept-1'] }, CHANGED, undefined)
  })

  it('Given a keep while a save is in flight, should pass that on so the draft is marked', () => {
    const draft = harness({ editing: false, restored: false })

    draft.current().keep({ committing: true })

    expect(mocks.keep).toHaveBeenCalledWith(NEW_ENTRY, CHANGED, { committing: true })
  })

  it('Given Leave for later on a new entry, should keep the values as a new-entry draft', () => {
    const draft = harness({ editing: false, restored: false })

    draft.current().keep()

    expect(mocks.keep).toHaveBeenCalledWith(NEW_ENTRY, CHANGED, undefined)
  })

  it("Given a new entry joined to today's saved entry, should keep and clear it with the new-entry draft it carried", () => {
    const draft = harness({ editing: false, restored: true })
    draft.joinTo(ENTRY)

    draft.current().keep()
    act(() => draft.current().clear())

    expect(mocks.keep).toHaveBeenCalledWith(JOINED, CHANGED, undefined)
    expect(mocks.discard).toHaveBeenCalledWith(JOINED)
  })
})
