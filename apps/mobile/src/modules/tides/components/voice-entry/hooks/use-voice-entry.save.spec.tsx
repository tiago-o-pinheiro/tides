import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useState } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import type { VoiceEngineEvents } from '../../../../voice/voice.types'
import { createCloudEngine, type RecorderPort } from '../../../../voice/engine/cloud-engine'
import { voicePanelViewOf } from '../lib/voice-panel-view'

const mocks = vi.hoisted(() => ({
  engineFactory: null as unknown as (events: VoiceEngineEvents) => unknown,
}))

vi.mock('react-native', () => ({
  AppState: { addEventListener: () => ({ remove: () => {} }) },
  Keyboard: { dismiss: () => {} },
  Linking: { openSettings: async () => {} },
}))
vi.mock('react-native-reanimated', () => ({
  useSharedValue: (initial: number) => ({ value: initial }),
  Easing: { bezier: () => () => 0 },
}))
vi.mock('../../../../language', () => ({ useLanguage: () => ({ language: 'es' }) }))
vi.mock('../../../../../core/services/auth', () => ({
  useAuth: () => ({ user: { aiReflectionsEnabled: true, voiceTranscribeEnabled: true } }),
}))
vi.mock('../../../../voice/lib/recordings-directory', () => ({ purgeVoiceRecordings: async () => {} }))
vi.mock('../../../../voice/engine/create-voice-engine', () => ({
  createVoiceEngine: (_locale: string, events: VoiceEngineEvents) => mocks.engineFactory(events),
}))

import { useSaveAfterVoice } from './use-save-after-voice'
import { useVoiceEntry } from './use-voice-entry'

type Composer = {
  entry: ReturnType<typeof useVoiceEntry>
  saving: ReturnType<typeof useSaveAfterVoice>
  note: string
}

const mountComposer = async (initialNote: string) => {
  const committed: string[] = []
  const latest: { current: Composer | null } = { current: null }
  const Harness = () => {
    const [note, setNote] = useState(initialNote)
    const entry = useVoiceEntry({ note, onChangeNote: setNote })
    const saving = useSaveAfterVoice({
      status: entry.panel?.state.status ?? null,
      overflowed: entry.panel?.overflowed ?? false,
      stopListening: () => entry.panel?.stop(),
      commit: () => committed.push(note),
    })
    latest.current = { entry, saving, note }
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Harness))
  })
  const composer = () => latest.current as Composer
  const view = () => {
    const panel = composer().entry.panel
    if (panel === null) throw new Error('no panel')
    return voicePanelViewOf(panel)
  }
  return { composer, view, committed, renderer }
}

const advance = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))

const cloudRecorder = (overrides: Partial<RecorderPort> = {}): RecorderPort => ({
  requestPermission: async () => true,
  prepare: async () => {},
  start: vi.fn(),
  stop: async () => ({ uri: 'file:///cache/voice-recordings/1.m4a', durationMs: 4000 }),
  readMetering: () => -30,
  readElapsedMs: () => 4000,
  recordingUri: () => null,
  release: async () => {},
  ...overrides,
})

const SPOKEN = 'hola mundo entero'

const onCloud = (recorder: () => RecorderPort, upload: () => Promise<string>) => {
  mocks.engineFactory = (events) =>
    createCloudEngine({ recorder: recorder(), upload, deleteFile: async () => {}, newIdempotencyKey: () => 'k', locale: 'es', events })
}

describe('[useVoiceEntry + useSaveAfterVoice] a save queued behind the voice', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given 4,995 characters written and Save tapped while listening to words that do not fit, should not save and should put the whole transcript in the page', async () => {
    onCloud(() => cloudRecorder(), async () => SPOKEN)
    const written = 'x'.repeat(REFLECTION_MAX_LENGTH - 5)
    const { composer, view, committed } = await mountComposer(written)

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    act(() => composer().saving.save())
    expect(composer().saving.waiting).toBe(true)

    await advance(0)

    expect(composer().note).toBe(`${written} hola mundo entero`)
    expect(committed).toEqual([])
    expect(composer().saving.waiting).toBe(false)
    expect(view().subKeys).not.toContain('voice.overflow')
    expect(composer().entry.panel?.state).toMatchObject({ status: 'done', text: 'hola mundo entero' })
  })

  it('Given Speak and a dictation that overflows the page, should put every spoken word in the page with no voice overflow line', async () => {
    onCloud(() => cloudRecorder(), async () => SPOKEN)
    const written = 'x'.repeat(REFLECTION_MAX_LENGTH - 5)
    const { composer, view, committed } = await mountComposer(written)
    act(() => composer().entry.changeMode('speak'))

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    await act(async () => composer().entry.panel?.stop())
    await advance(0)

    expect(composer().note).toBe(`${written} hola mundo entero`)
    expect(composer().note.length).toBeGreaterThan(REFLECTION_MAX_LENGTH)
    expect(composer().entry.mode).toBe('speak')
    expect(view()).toMatchObject({ statusKey: 'voice.done', subKeys: ['voice.done.hint'] })
    expect(committed).toEqual([])
  })

  it('Given a dictation that overflows the page and the person switching to Write, should put every spoken word in the page', async () => {
    onCloud(() => cloudRecorder(), async () => SPOKEN)
    const written = 'x'.repeat(REFLECTION_MAX_LENGTH - 5)
    const { composer } = await mountComposer(written)
    act(() => composer().entry.changeMode('speak'))

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    act(() => composer().entry.changeMode('write'))
    await advance(0)

    expect(composer().entry.mode).toBe('write')
    expect(composer().note).toBe(`${written} hola mundo entero`)
  })

  it('Given words that fit and Save tapped while listening, should still save the note that holds them', async () => {
    onCloud(() => cloudRecorder(), async () => 'luego me senté')
    const { composer, committed } = await mountComposer('Barrí el pasillo.')

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    act(() => composer().saving.save())
    await advance(0)

    expect(committed).toEqual(['Barrí el pasillo. luego me senté'])
  })

  it('Given one dictation of "hola" and a second start that fails before listening, should keep "hola" once', async () => {
    let granted = true
    onCloud(() => cloudRecorder({ requestPermission: async () => granted }), async () => 'hola')
    const { composer, view } = await mountComposer('')

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    await act(async () => composer().entry.panel?.stop())
    await advance(0)
    expect(composer().note).toBe('hola')

    granted = false
    await act(async () => composer().entry.panel?.start())
    await advance(0)

    expect(view().noticeKey).toBe('voice.denied.title')
    expect(composer().note).toBe('hola')
  })

  it('Given Save queued while listening and a cloud recorder whose stop never returns, should clear the save, keep the words written and show the voice error', async () => {
    onCloud(() => cloudRecorder({ stop: () => new Promise(() => {}) }), async () => 'nunca')
    const { composer, view, committed } = await mountComposer('Barrí el pasillo.')

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    act(() => composer().saving.save())
    expect(composer().saving.waiting).toBe(true)

    await advance(10_000)

    expect(composer().saving.waiting).toBe(false)
    expect(committed).toEqual([])
    expect(composer().note).toBe('Barrí el pasillo.')
    expect(view().noticeKey).toBe('voice.error.final')
  })

  it('Given a stalled cloud stop and the composer closing, should leave no deadline running once the stop is bounded', async () => {
    const release = vi.fn(async () => {})
    onCloud(() => cloudRecorder({ stop: () => new Promise(() => {}), release }), async () => 'nunca')
    const { composer, renderer } = await mountComposer('')

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    act(() => composer().saving.save())
    await advance(100)
    await act(async () => renderer.unmount())
    await advance(10_000)

    expect(release).toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('Given Save queued and the cloud stop returning in time, should save and leave no deadline behind', async () => {
    onCloud(() => cloudRecorder(), async () => 'hoy fue un buen día')
    const { composer, committed, renderer } = await mountComposer('')

    await act(async () => composer().entry.panel?.start())
    await advance(0)
    act(() => composer().saving.save())
    await advance(0)

    expect(committed).toEqual(['hoy fue un buen día'])
    expect(vi.getTimerCount()).toBe(0)
    await act(async () => renderer.unmount())
  })
})
