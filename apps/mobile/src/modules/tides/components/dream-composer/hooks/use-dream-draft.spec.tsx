import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { useDreamDraft } from './use-dream-draft'

const DREAM = { id: 'd1', moodSlot: 1, text: 'el mar' } as Models.DreamEntry

const draftOf = (existing: Models.DreamEntry | null, carriedText?: string) => {
  let result!: ReturnType<typeof useDreamDraft>
  const Probe = () => {
    result = useDreamDraft(existing, carriedText)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return result.draft
}

describe('[useDreamDraft]', () => {
  it('Given kept words, should join them after the saved dream the way kept words are joined and stay dirty', () => {
    const draft = draftOf(DREAM, 'otro tramo')
    expect(draft.text).toBe('el mar\n\notro tramo')
    expect(draft.isDirty).toBe(true)
  })

  it('Given no kept words, should open with the saved dream untouched and clean', () => {
    const draft = draftOf(DREAM)
    expect(draft.text).toBe('el mar')
    expect(draft.isDirty).toBe(false)
  })
})
