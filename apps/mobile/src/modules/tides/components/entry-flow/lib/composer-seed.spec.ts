import { describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

vi.mock('../../../tides.layout', () => ({ moodWordIndexFromDescriptor: () => null }))

import { composerExitOf, composerSeedOf, isComposerDirty, resumedSeedOf } from './composer-seed'

const WORDS = ['radiante', 'a gusto', 'bien', 'inquieto', 'triste']

const ENTRY = {
  id: 'e1',
  moodSlot: 3,
  descriptor: 'inquieto',
  intensity: 4,
  reflection: 'Otra vez la reunión.',
} as Models.MoodEntry

describe('[composerSeedOf]', () => {
  it('Given a new entry, should open on the intensity with the mood the dial chose', () => {
    const seed = composerSeedOf({ existing: null, initialMood: 3, initialStep: 0, moodWords: WORDS, draft: null })
    expect(seed.values).toEqual({ step: 1, mood: 3, intensity: 2, note: '' })
  })

  it('Given a draft left for later and another mood held, should let the new mood win, ask its own intensity first and keep her words waiting', () => {
    const seed = composerSeedOf({
      existing: null,
      initialMood: 1,
      initialStep: 0,
      moodWords: WORDS,
      draft: { mood: 3, intensity: 4, note: 'Lo que dejé', step: 2 },
    })
    expect(seed.values).toEqual({ step: 1, mood: 1, intensity: 2, note: 'Lo que dejé' })
    expect(seed.baseline.note).toBe('')
  })

  it('Given a draft left for later and its mood held again, should open on the page with its mood, intensity and words', () => {
    const seed = composerSeedOf({
      existing: null,
      initialMood: 3,
      initialStep: 1,
      moodWords: WORDS,
      draft: { mood: 3, intensity: 4, note: 'Lo que dejé', step: 1 },
    })
    expect(seed.values).toEqual({ step: 2, mood: 3, intensity: 4, note: 'Lo que dejé' })
  })

  it('Given a draft left for later and no mood held, should open on the page with the draft as she left it', () => {
    const seed = composerSeedOf({
      existing: null,
      initialMood: null,
      initialStep: 1,
      moodWords: WORDS,
      draft: { mood: 0, intensity: 3, note: 'Lo que dejé', step: 2 },
    })
    expect(seed.values).toEqual({ step: 2, mood: 0, intensity: 3, note: 'Lo que dejé' })
  })

  it("Given an edit, should start from the entry's own values at the step asked", () => {
    const seed = composerSeedOf({ existing: ENTRY, initialMood: null, initialStep: 2, moodWords: WORDS, draft: null })
    expect(seed.values).toEqual({ step: 2, mood: 3, intensity: 3, note: 'Otra vez la reunión.' })
  })

  it('Given an edit left for later, should restore the kept edit and keep the entry as the baseline', () => {
    const draft = { mood: 0, intensity: 1, note: 'Cambiado', step: 2 as const }
    const seed = composerSeedOf({ existing: ENTRY, initialMood: null, initialStep: 0, moodWords: WORDS, draft })
    expect(seed.values).toEqual(draft)
    expect(seed.baseline.note).toBe('Otra vez la reunión.')
  })
})

describe('[resumedSeedOf]', () => {
  const KEPT = { mood: 3, intensity: 4, note: 'Otra vez la reunión.\n\nY algo más.', step: 2 as const }

  it("Given today's kept page and its mood held again, should open on the page with the draft's mood, intensity and words", () => {
    const seed = resumedSeedOf({ entry: ENTRY, draft: KEPT, initialMood: 3, moodWords: WORDS })
    expect(seed.values).toEqual({ step: 2, mood: 3, intensity: 4, note: KEPT.note })
  })

  it("Given today's kept page and no mood held, should open on the page as she left it", () => {
    const seed = resumedSeedOf({ entry: ENTRY, draft: KEPT, initialMood: null, moodWords: WORDS })
    expect(seed.values).toEqual({ step: 2, mood: 3, intensity: 4, note: KEPT.note })
  })

  it("Given today's kept page and another mood held, should ask that mood its own intensity first with her words waiting", () => {
    const seed = resumedSeedOf({ entry: ENTRY, draft: KEPT, initialMood: 1, moodWords: WORDS })
    expect(seed.values).toEqual({ step: 1, mood: 1, intensity: 2, note: KEPT.note })
  })

  it("Given today's kept page, should keep the saved entry as the baseline", () => {
    const seed = resumedSeedOf({ entry: ENTRY, draft: KEPT, initialMood: 1, moodWords: WORDS })
    expect(seed.baseline).toEqual({ step: 2, mood: 3, intensity: 3, note: 'Otra vez la reunión.' })
  })
})

describe('[composerExitOf]', () => {
  const baseline = { step: 1 as const, mood: 3, intensity: 2, note: '' }

  it('Given a new entry with words on the page, should leave them for later', () => {
    expect(composerExitOf({ editing: false, values: { ...baseline, note: 'algo' }, baseline, hasDraft: false })).toBe('keep')
  })

  it('Given a new entry with only blank space, should simply close', () => {
    expect(composerExitOf({ editing: false, values: { ...baseline, note: '   ' }, baseline, hasDraft: false })).toBe('close')
  })

  it('Given an edit with any change or a kept draft, should leave it for later', () => {
    expect(composerExitOf({ editing: true, values: { ...baseline, intensity: 4 }, baseline, hasDraft: false })).toBe('keep')
    expect(composerExitOf({ editing: true, values: baseline, baseline, hasDraft: true })).toBe('keep')
  })

  it('Given an untouched edit, should simply close', () => {
    expect(composerExitOf({ editing: true, values: baseline, baseline, hasDraft: false })).toBe('close')
  })

  it('Given whitespace typed into an edit, should count it as a change so the exact text is kept', () => {
    expect(isComposerDirty({ ...baseline, note: ' ' }, baseline)).toBe(true)
  })
})
