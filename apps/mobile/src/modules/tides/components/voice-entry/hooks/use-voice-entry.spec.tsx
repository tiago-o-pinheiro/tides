import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { VOICE_LIMITS } from '@tides/models'
import { duration } from '@tides/styleguide'
import type { VoiceEngineEvents } from '../../../../voice/voice.types'
import { createCloudEngine, type RecorderPort } from '../../../../voice/engine/cloud-engine'
import { voicePanelViewOf } from '../lib/voice-panel-view'

const mocks = vi.hoisted(() => ({
  user: {} as Record<string, unknown>,
  engineFactory: null as unknown as (events: VoiceEngineEvents) => unknown,
  appStateListeners: [] as Array<(state: string) => void>,
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, listener: (state: string) => void) => {
      mocks.appStateListeners.push(listener)
      return { remove: () => {} }
    },
  },
  Keyboard: { dismiss: () => {} },
  Linking: { openSettings: async () => {} },
}))
vi.mock('react-native-reanimated', () => ({
  useSharedValue: (initial: number) => ({ value: initial }),
  Easing: { bezier: () => () => 0 },
}))
vi.mock('../../../../language', () => ({ useLanguage: () => ({ language: 'es' }) }))
vi.mock('../../../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))
vi.mock('../../../../voice/lib/recordings-directory', () => ({ purgeVoiceRecordings: async () => {} }))
vi.mock('../../../../voice/engine/create-voice-engine', () => ({
  createVoiceEngine: (_locale: string, events: VoiceEngineEvents) => mocks.engineFactory(events),
}))

import { useVoiceEntry } from './use-voice-entry'

const LIMIT_MS = VOICE_LIMITS.clientStopSeconds * 1000

type Probe = ReturnType<typeof useVoiceEntry>

const mount = async (onChangeNote: (note: string) => void) => {
  const latest: { current: Probe | null } = { current: null }
  const Harness = () => {
    latest.current = useVoiceEntry({ note: '', onChangeNote })
    return null
  }
  await act(async () => {
    TestRenderer.create(createElement(Harness))
  })
  const entry = () => latest.current as Probe
  const view = () => {
    const panel = entry().panel
    if (panel === null) throw new Error('no panel')
    return voicePanelViewOf(panel)
  }
  return { entry, view }
}

const advance = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))

describe('[useVoiceEntry] the five-minute cap and the wait lines', () => {
  const onChangeNote = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    onChangeNote.mockReset()
    mocks.appStateListeners = []
    mocks.user = { aiReflectionsEnabled: true, voiceTranscribeEnabled: true }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the cloud and 300 seconds of recording, should stop, upload as usual, put the words in the page and show the cap line at rest', async () => {
    let elapsedMs = 0
    const recorder: RecorderPort = {
      requestPermission: async () => true,
      prepare: async () => {},
      start: vi.fn(),
      stop: vi.fn(async () => ({ uri: 'file:///cache/voice-recordings/1.m4a', durationMs: elapsedMs })),
      readMetering: () => -30,
      readElapsedMs: () => elapsedMs,
      recordingUri: () => null,
      release: async () => {},
    }
    const upload = vi.fn(async () => 'palabras de cinco minutos')
    mocks.engineFactory = (events) =>
      createCloudEngine({
        recorder,
        upload,
        deleteFile: async () => {},
        newIdempotencyKey: () => 'key-1',
        locale: 'es',
        events,
      })
    const { entry, view } = await mount(onChangeNote)

    await act(async () => entry().panel?.start())
    await advance(0)
    elapsedMs = LIMIT_MS
    await advance(100)

    expect(recorder.stop).toHaveBeenCalledTimes(1)
    expect(upload).toHaveBeenCalledTimes(1)
    expect(upload).toHaveBeenCalledWith(expect.objectContaining({ durationMs: LIMIT_MS, idempotencyKey: 'key-1' }))
    expect(onChangeNote).toHaveBeenCalledWith('palabras de cinco minutos')
    expect(view()).toMatchObject({ orb: 'idle', statusKey: 'voice.done' })
    expect(view().subKeys).toContain('voice.cap.hint')
  })

  it('Given a cloud upload that takes long, should show Writing it down, then the slow line at 8 seconds, then the retry notice at 25', async () => {
    const recorder: RecorderPort = {
      requestPermission: async () => true,
      prepare: async () => {},
      start: vi.fn(),
      stop: async () => ({ uri: 'file:///cache/voice-recordings/2.m4a', durationMs: 4000 }),
      readMetering: () => -30,
      readElapsedMs: () => 4000,
      recordingUri: () => null,
      release: async () => {},
    }
    mocks.engineFactory = (events) =>
      createCloudEngine({
        recorder,
        upload: () => new Promise<string>(() => {}),
        deleteFile: async () => {},
        newIdempotencyKey: () => 'key-2',
        locale: 'es',
        events,
      })
    const { entry, view } = await mount(onChangeNote)
    await act(async () => entry().panel?.start())
    await advance(0)
    await act(async () => entry().panel?.stop())
    await advance(0)

    expect(view()).toMatchObject({ orb: 'writing', statusKey: 'voice.writing' })
    await advance(duration.waitSlow - 1)
    expect(view().statusKey).toBe('voice.writing')
    await advance(1)
    expect(view().statusKey).toBe('voice.writing.slow')

    await advance(duration.waitLong - duration.waitSlow)
    expect(view()).toMatchObject({ noticeKey: 'voice.error.cloud', actions: ['retry', 'write'], orb: null })
  })

  it('Given the person leaving Speak while the permission prompt is still up, should cancel the session so the recorder never starts', async () => {
    let answer: (granted: boolean) => void = () => {}
    const recorder: RecorderPort = {
      requestPermission: () => new Promise<boolean>((resolve) => (answer = resolve)),
      prepare: vi.fn(async () => {}),
      start: vi.fn(),
      stop: async () => ({ uri: null, durationMs: 0 }),
      readMetering: () => -30,
      readElapsedMs: () => 0,
      recordingUri: () => null,
      release: async () => {},
    }
    mocks.engineFactory = (events) =>
      createCloudEngine({ recorder, upload: async () => 'x', deleteFile: async () => {}, newIdempotencyKey: () => 'k', locale: 'es', events })
    const { entry } = await mount(onChangeNote)

    await act(async () => entry().panel?.start())
    await advance(0)
    act(() => entry().changeMode('write'))
    await act(async () => answer(true))
    await advance(500)

    expect(recorder.prepare).not.toHaveBeenCalled()
    expect(recorder.start).not.toHaveBeenCalled()
    expect(entry().mode).toBe('write')
  })

  it('Given the person leaving Speak while the recorder is preparing, should cancel the session so the recorder never starts', async () => {
    let ready: () => void = () => {}
    const recorder: RecorderPort = {
      requestPermission: async () => true,
      prepare: () => new Promise<void>((resolve) => (ready = resolve)),
      start: vi.fn(),
      stop: async () => ({ uri: null, durationMs: 0 }),
      readMetering: () => -30,
      readElapsedMs: () => 0,
      recordingUri: () => null,
      release: vi.fn(async () => {}),
    }
    mocks.engineFactory = (events) =>
      createCloudEngine({ recorder, upload: async () => 'x', deleteFile: async () => {}, newIdempotencyKey: () => 'k', locale: 'es', events })
    const { entry } = await mount(onChangeNote)

    await act(async () => entry().panel?.start())
    await advance(0)
    act(() => entry().changeMode('write'))
    await act(async () => ready())
    await advance(500)

    expect(recorder.start).not.toHaveBeenCalled()
    expect(recorder.release).toHaveBeenCalled()
  })

  it('Given a cancelled recording whose stop is still outstanding when a new one starts, should finish the old shutdown before the new recorder prepares, and never release after it', async () => {
    const log: string[] = []
    const settle: Array<() => void> = []
    let recorderCount = 0
    mocks.engineFactory = (events) => {
      const name = `recorder-${(recorderCount += 1)}`
      const recorder: RecorderPort = {
        requestPermission: async () => true,
        prepare: async () => void log.push(`${name}.prepare`),
        start: () => void log.push(`${name}.start`),
        stop: () =>
          new Promise<{ uri: string | null; durationMs: number }>((resolve) => {
            log.push(`${name}.stop`)
            settle.push(() => resolve({ uri: `file:///${name}.m4a`, durationMs: 1000 }))
          }),
        readMetering: () => -30,
        readElapsedMs: () => 0,
        recordingUri: () => null,
        release: async () => void log.push(`${name}.release`),
      }
      return createCloudEngine({ recorder, upload: async () => 'x', deleteFile: async () => {}, newIdempotencyKey: () => 'k', locale: 'es', events })
    }
    const { entry } = await mount(onChangeNote)

    await act(async () => entry().panel?.start())
    await advance(0)
    await act(async () => void entry().panel?.stop())
    await advance(0)
    await act(async () => entry().changeMode('write'))
    await act(async () => entry().panel?.start())
    await advance(0)

    expect(log).toEqual(['recorder-1.prepare', 'recorder-1.start', 'recorder-1.stop'])

    await act(async () => settle[0]?.())
    await advance(0)

    expect(log.indexOf('recorder-1.release')).toBeGreaterThan(-1)
    expect(log.indexOf('recorder-2.prepare')).toBeGreaterThan(log.indexOf('recorder-1.release'))
    expect(log.lastIndexOf('recorder-1.release')).toBeLessThan(log.indexOf('recorder-2.prepare'))
  })

  it('Given start A, Write, start B, A finishing, then Write and B being granted, should end with no recorder started', async () => {
    const answers: Array<(granted: boolean) => void> = []
    const started = vi.fn()
    mocks.engineFactory = (events) => {
      const recorder: RecorderPort = {
        requestPermission: () => new Promise<boolean>((resolve) => answers.push(resolve)),
        prepare: async () => {},
        start: started,
        stop: async () => ({ uri: null, durationMs: 0 }),
        readMetering: () => -30,
        readElapsedMs: () => 0,
        recordingUri: () => null,
        release: async () => {},
      }
      return createCloudEngine({ recorder, upload: async () => 'x', deleteFile: async () => {}, newIdempotencyKey: () => 'k', locale: 'es', events })
    }
    const { entry } = await mount(onChangeNote)

    await act(async () => entry().panel?.start())
    await advance(0)
    act(() => entry().changeMode('write'))
    act(() => entry().changeMode('speak'))
    await act(async () => entry().panel?.start())
    await advance(0)
    await act(async () => answers[0]?.(false))
    await advance(0)
    act(() => entry().changeMode('write'))
    await act(async () => answers[1]?.(true))
    await advance(500)

    expect(started).not.toHaveBeenCalled()
    expect(entry().mode).toBe('write')
  })

})

describe('[useVoiceEntry] stopping keeps the words', () => {
  const onChangeNote = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    onChangeNote.mockReset()
    mocks.appStateListeners = []
    mocks.user = { aiReflectionsEnabled: true, voiceTranscribeEnabled: true }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the cloud, a tap to stop, the upload and its transcript, should put the transcript in the page', async () => {
    const recorder: RecorderPort = {
      requestPermission: async () => true,
      prepare: async () => {},
      start: vi.fn(),
      stop: vi.fn(async () => ({ uri: 'file:///cache/voice-recordings/3.m4a', durationMs: 4000 })),
      readMetering: () => -30,
      readElapsedMs: () => 4000,
      recordingUri: () => null,
      release: async () => {},
    }
    let answer: (text: string) => void = () => {}
    const upload = vi.fn(() => new Promise<string>((resolve) => (answer = resolve)))
    mocks.engineFactory = (events) =>
      createCloudEngine({ recorder, upload, deleteFile: async () => {}, newIdempotencyKey: () => 'key-3', locale: 'es', events })
    const { entry, view } = await mount(onChangeNote)

    await act(async () => entry().panel?.start())
    await advance(0)
    await act(async () => entry().panel?.stop())
    await advance(0)
    expect(recorder.stop).toHaveBeenCalledTimes(1)
    expect(upload).toHaveBeenCalledWith(expect.objectContaining({ durationMs: 4000, idempotencyKey: 'key-3' }))
    expect(view()).toMatchObject({ orb: 'writing' })
    expect(onChangeNote).not.toHaveBeenCalled()

    await act(async () => answer(' hoy fue un buen día '))
    await advance(0)

    expect(onChangeNote).toHaveBeenCalledTimes(1)
    expect(onChangeNote).toHaveBeenCalledWith('hoy fue un buen día')
    expect(view()).toMatchObject({ orb: 'idle', statusKey: 'voice.done' })
  })
})

