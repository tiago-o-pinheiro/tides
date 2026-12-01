import { describe, expect, it } from 'vitest'
import { isSameSave, joinedPageOf, restsOnJoin, sameWords, wordsBeyondSaved } from './same-day-join'

describe('[joinedPageOf]', () => {
  it('Given words already saved today, should keep them first, then one blank line, then her new words', () => {
    expect(joinedPageOf('Lo de esta mañana.', 'Y lo de ahora.')).toEqual({
      note: 'Lo de esta mañana.\n\nY lo de ahora.',
      broughtFrom: 20,
    })
  })

  it('Given the saved page ends in a blank line, should still leave exactly one blank line between them', () => {
    expect(joinedPageOf('Lo de esta mañana.\n\n', 'Y lo de ahora.').note).toBe('Lo de esta mañana.\n\nY lo de ahora.')
  })

  it('Given nothing written on the saved entry, should bring her words alone with no blank line', () => {
    expect(joinedPageOf('', 'Y lo de ahora.')).toEqual({ note: 'Y lo de ahora.', broughtFrom: 0 })
  })

  it('Given she brought no words, should leave the saved page as it was and rest at its end', () => {
    expect(joinedPageOf('Lo de esta mañana.', '  ')).toEqual({ note: 'Lo de esta mañana.', broughtFrom: 18 })
  })

  it('Given both pages full of different words, should cut nothing', () => {
    expect(joinedPageOf('x'.repeat(5000), 'y'.repeat(5000)).note).toHaveLength(10002)
  })

  it('Given the very words the page already holds, should leave the page as it was rather than write them twice', () => {
    const page = 'x'.repeat(5000)

    expect(joinedPageOf(page, page)).toEqual({ note: page, broughtFrom: 5000 })
    expect(joinedPageOf('Lo de esta  mañana.\n', 'Lo de esta mañana.')).toEqual({
      note: 'Lo de esta  mañana.\n',
      broughtFrom: 20,
    })
  })

  it('Given her words begin with the saved page because she wrote on, should keep her page once and rest where she wrote on', () => {
    expect(joinedPageOf('Lo de esta mañana.', 'Lo de esta mañana.\n\nY lo de ahora.')).toEqual({
      note: 'Lo de esta mañana.\n\nY lo de ahora.',
      broughtFrom: 20,
    })
    expect(joinedPageOf('Lo de esta  mañana.\n', 'Lo de esta mañana. Y sigo.')).toEqual({
      note: 'Lo de esta mañana. Y sigo.',
      broughtFrom: 19,
    })
  })

  it('Given her words begin with only part of a saved word, should join both pages whole', () => {
    expect(joinedPageOf('Lo de esta mañana', 'Lo de esta mañanas y más').note).toBe(
      'Lo de esta mañana\n\nLo de esta mañanas y más',
    )
  })

  it('Given her words only part of the saved page, should still join them where she can see them', () => {
    expect(joinedPageOf('Estoy bien hoy.', 'bien').note).toBe('Estoy bien hoy.\n\nbien')
    expect(joinedPageOf('Lo de esta mañana.\n\nY lo de ahora.', 'Y lo de ahora.').note).toBe(
      'Lo de esta mañana.\n\nY lo de ahora.\n\nY lo de ahora.',
    )
  })
})

describe('[sameWords]', () => {
  it('Given the same words in any spacing, should read them as the same', () => {
    expect(sameWords('Lo que  escribí\nsin red. ', '  Lo que escribí sin red.')).toBe(true)
  })

  it('Given words only contained in the saved page, should not read them as the same', () => {
    expect(sameWords('Estoy bien hoy.', 'bien')).toBe(false)
  })
})

describe('[isSameSave]', () => {
  const SAVED = { reflection: 'Lo que escribí sin red.', intensity: 4, moodSlot: 2, descriptor: 'Bajo' }

  it('Given the replay of a save that landed, should read it as already saved', () => {
    expect(isSameSave(SAVED, { reflection: 'Lo que escribí  sin red.\n', intensity: 4, moodSlot: 2, descriptor: 'Bajo' })).toBe(true)
  })

  it('Given a mood-only save replayed, should read it as already saved', () => {
    expect(isSameSave({ ...SAVED, reflection: '' }, { reflection: '  ', intensity: 4, moodSlot: 2, descriptor: 'Bajo' })).toBe(true)
  })

  it('Given a one-word note the saved page merely contains, should not read it as saved', () => {
    expect(isSameSave({ ...SAVED, reflection: 'Estoy bien hoy.' }, { reflection: 'bien', intensity: 4, moodSlot: 2, descriptor: 'Bajo' })).toBe(false)
  })

  it('Given the same words with another mood or intensity, should not read it as saved', () => {
    expect(isSameSave(SAVED, { reflection: SAVED.reflection, intensity: 4, moodSlot: 0, descriptor: 'A gusto' })).toBe(false)
    expect(isSameSave(SAVED, { reflection: SAVED.reflection, intensity: 2, moodSlot: 2, descriptor: 'Bajo' })).toBe(false)
  })

  it('Given a save without a mood slot, should compare the mood word instead', () => {
    expect(isSameSave(SAVED, { reflection: SAVED.reflection, intensity: 4, descriptor: 'Bajo' })).toBe(true)
    expect(isSameSave(SAVED, { reflection: SAVED.reflection, intensity: 4, descriptor: 'Inquieta' })).toBe(false)
  })
})

describe('[restsOnJoin]', () => {
  const joined = joinedPageOf('Lo de esta mañana.', 'Y lo de ahora.')

  it('Given the page as it was joined, should rest on her new words', () => {
    expect(restsOnJoin(joined.note, joined)).toBe(true)
  })

  it('Given she has written on, should stop resting so the page follows her caret again', () => {
    expect(restsOnJoin(`${joined.note} más`, joined)).toBe(false)
    expect(restsOnJoin(joined.note, null)).toBe(false)
  })
})

describe('[wordsBeyondSaved]', () => {
  it('Given a page that wrote on past the saved words, should give back only what was written on', () => {
    expect(wordsBeyondSaved('Ya guardado.', 'Ya guardado.\n\nLo que escribí sin red.')).toBe('Lo que escribí sin red.')
  })

  it('Given a page she rewrote, should give back her whole page', () => {
    expect(wordsBeyondSaved('Ya guardado.', 'Otra cosa.')).toBe('Otra cosa.')
  })

  it('Given a page holding only the saved words, should give back nothing', () => {
    expect(wordsBeyondSaved('Ya guardado.', ' Ya  guardado. ')).toBe('')
  })

  it('Given nothing saved, should give back her whole page', () => {
    expect(wordsBeyondSaved('', 'Lo que escribí sin red.')).toBe('Lo que escribí sin red.')
  })
})
