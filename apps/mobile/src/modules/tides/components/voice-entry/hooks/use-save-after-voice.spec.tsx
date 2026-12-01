import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { VoiceStatus } from '../../../../voice'
import { useSaveAfterVoice } from './use-save-after-voice'

type Api = ReturnType<typeof useSaveAfterVoice>

const harness = (initial: VoiceStatus | null) => {
  const stopListening = vi.fn()
  const committedNotes: string[] = []
  const latest: { current: Api | null } = { current: null }
  const Probe = (props: { status: VoiceStatus | null; note: string; overflowed: boolean }) => {
    latest.current = useSaveAfterVoice({
      status: props.status,
      overflowed: props.overflowed,
      stopListening,
      commit: () => committedNotes.push(props.note),
    })
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { status: initial, note: '', overflowed: false }))
  })
  return {
    api: () => latest.current as Api,
    stopListening,
    committedNotes,
    becomes: (status: VoiceStatus | null, note = '', overflowed = false) =>
      act(() => renderer.update(createElement(Probe, { status, note, overflowed }))),
  }
}

describe('[useSaveAfterVoice]', () => {
  it('Given no voice session running, should save at once', () => {
    const view = harness(null)

    act(() => view.api().save())

    expect(view.committedNotes).toEqual([''])
    expect(view.api().waiting).toBe(false)
  })

  it('Given the phone still listening, should stop it and wait instead of saving words that have not landed', () => {
    const view = harness('listening')

    act(() => view.api().save())

    expect(view.stopListening).toHaveBeenCalledTimes(1)
    expect(view.committedNotes).toEqual([])
    expect(view.api().waiting).toBe(true)
  })

  it('Given the words landing after the stop, should save the note that holds them', () => {
    const view = harness('listening')
    act(() => view.api().save())

    view.becomes('done', 'hoy me siento tranquilo')

    expect(view.committedNotes).toEqual(['hoy me siento tranquilo'])
    expect(view.api().waiting).toBe(false)
  })

  it('Given a second press while waiting, should not stop or save twice', () => {
    const view = harness('listening')
    act(() => view.api().save())
    act(() => view.api().save())
    view.becomes('done', 'hola')

    expect(view.stopListening).toHaveBeenCalledTimes(1)
    expect(view.committedNotes).toEqual(['hola'])
  })

  it('Given the cloud still writing it out, should wait without stopping anything', () => {
    const view = harness('transcribing')
    act(() => view.api().save())

    expect(view.stopListening).not.toHaveBeenCalled()
    view.becomes('done', 'hoy fue un buen día')
    expect(view.committedNotes).toEqual(['hoy fue un buen día'])
  })

  it('Given the voice ending in an error or being set aside, should not save and should stop waiting', () => {
    const failed = harness('transcribing')
    act(() => failed.api().save())
    failed.becomes('error')

    const setAside = harness('listening')
    act(() => setAside.api().save())
    setAside.becomes('idle')

    expect(failed.committedNotes).toEqual([])
    expect(failed.api().waiting).toBe(false)
    expect(setAside.committedNotes).toEqual([])
    expect(setAside.api().waiting).toBe(false)
  })

  it('Given the words landing with an overflow, should drop the queued save so the overflow line stays in view', () => {
    const view = harness('listening')
    act(() => view.api().save())

    view.becomes('done', 'x hola', true)

    expect(view.committedNotes).toEqual([])
    expect(view.api().waiting).toBe(false)
  })
})
