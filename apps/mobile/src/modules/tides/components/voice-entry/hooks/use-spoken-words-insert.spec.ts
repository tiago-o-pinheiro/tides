import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { VoiceSessionState } from '../../../../voice'
import { useSpokenWordsInsert } from './use-spoken-words-insert'

const state = (overrides: Partial<VoiceSessionState> = {}): VoiceSessionState => ({
  session: 1,
  status: 'idle',
  text: '',
  error: null,
  canRetry: false,
  reachedLimit: false,
  ...overrides,
})

type Props = Parameters<typeof useSpokenWordsInsert>[0]

const mount = (initial: Props) => {
  const latest = { current: false }
  const Probe = (props: Props) => {
    latest.current = useSpokenWordsInsert(props)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, initial))
  })
  return { overflowed: () => latest.current, update: (props: Props) => act(() => renderer.update(createElement(Probe, props))) }
}

describe('[useSpokenWordsInsert]', () => {
  const onChangeNote = vi.fn()
  const onNothingHeard = vi.fn()

  beforeEach(() => {
    onChangeNote.mockReset()
    onNothingHeard.mockReset()
  })

  it('Given a finished session, should add the exact words to the end of the note once', () => {
    const done = state({ status: 'done', text: 'luego me senté' })
    const view = mount({ state: done, note: 'Barrí el pasillo.', onChangeNote, onNothingHeard })
    view.update({ state: done, note: 'Barrí el pasillo.', onChangeNote, onNothingHeard })

    expect(onChangeNote).toHaveBeenCalledTimes(1)
    expect(onChangeNote).toHaveBeenCalledWith('Barrí el pasillo. luego me senté')
  })

  it('Given a session still listening, should not touch the note', () => {
    mount({ state: state({ status: 'listening', text: 'hoy' }), note: '', onChangeNote, onNothingHeard })
    expect(onChangeNote).not.toHaveBeenCalled()
  })

  it('Given nothing heard, should add nothing and let the session return to rest', () => {
    mount({ state: state({ status: 'done', text: '  ' }), note: 'x', onChangeNote, onNothingHeard })

    expect(onChangeNote).not.toHaveBeenCalled()
    expect(onNothingHeard).toHaveBeenCalledTimes(1)
  })

  it('Given a transcript that does not fit the page, should add all of it and report the overflow', () => {
    const spoken = Array.from({ length: 1500 }, () => 'palabra').join(' ')
    const view = mount({ state: state({ status: 'done', text: spoken }), note: '', onChangeNote, onNothingHeard })

    expect(onChangeNote).toHaveBeenCalledWith(spoken)
    expect(view.overflowed()).toBe(true)
  })

  it('Given an error with no words heard, should leave the note and the error alone', () => {
    mount({ state: state({ status: 'error', error: 'provider', canRetry: true }), note: 'x', onChangeNote, onNothingHeard })

    expect(onChangeNote).not.toHaveBeenCalled()
    expect(onNothingHeard).not.toHaveBeenCalled()
  })

  it('Given a later state of the same session still holding its words, should not add them a second time', () => {
    const done = state({ session: 1, status: 'done', text: 'hola' })
    const view = mount({ state: done, note: '', onChangeNote, onNothingHeard })
    view.update({ state: { ...done, status: 'error', error: 'permission-denied' }, note: 'hola', onChangeNote, onNothingHeard })

    expect(onChangeNote).toHaveBeenCalledTimes(1)
    expect(onChangeNote).toHaveBeenCalledWith('hola')
  })

  it('Given a cloud error with no words and then the retried transcript in the same session, should add the transcript', () => {
    const failed = state({ session: 2, status: 'error', error: 'provider', canRetry: true })
    const view = mount({ state: failed, note: '', onChangeNote, onNothingHeard })
    view.update({ state: state({ session: 2, status: 'done', text: 'al final sí' }), note: '', onChangeNote, onNothingHeard })

    expect(onChangeNote).toHaveBeenCalledWith('al final sí')
  })

  it('Given a new session with the same words, should add them again', () => {
    const view = mount({ state: state({ session: 1, status: 'done', text: 'hola' }), note: '', onChangeNote, onNothingHeard })
    view.update({ state: state({ session: 2, status: 'done', text: 'hola' }), note: 'hola', onChangeNote, onNothingHeard })

    expect(onChangeNote).toHaveBeenLastCalledWith('hola hola')
  })
})
