import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  record: vi.fn(),
  prepare: vi.fn(async (_options?: unknown) => {}),
  setAudioMode: vi.fn(async () => {}),
  nativeStop: (async () => {}) as () => Promise<void>,
  move: vi.fn(async (uri: string) => uri),
}))

const EXPO_FILE = 'file:///cache/AudioRecorder/a.m4a'
const VOICE_FILE = 'file:///cache/voice-recordings/1.m4a'

vi.mock('expo-audio', () => ({
  AudioModule: {
    AudioRecorder: class {
      released = false
      get uri() {
        if (this.released) throw new Error('NativeSharedObjectNotFoundException')
        return 'file:///cache/AudioRecorder/a.m4a'
      }
      record = mocks.record
      prepareToRecordAsync = mocks.prepare
      stop = () => mocks.nativeStop()
      release = () => {
        this.released = true
      }
      getStatus = () => {
        if (this.released) throw new Error('NativeSharedObjectNotFoundException')
        return { durationMillis: 1000, metering: -20 }
      }
    },
  },
  requestRecordingPermissionsAsync: async () => ({ granted: true }),
  setAudioModeAsync: mocks.setAudioMode,
  AudioQuality: { MEDIUM: 64 },
  RecordingPresets: {
    HIGH_QUALITY: {
      extension: '.m4a',
      sampleRate: 44100,
      numberOfChannels: 2,
      bitRate: 128000,
      android: { outputFormat: 'mpeg4', audioEncoder: 'aac' },
      ios: { outputFormat: 'aac ', audioQuality: 127 },
    },
  },
}))
vi.mock('../lib/recordings-directory', () => ({ moveIntoVoiceDirectory: (uri: string) => mocks.move(uri) }))

import { VOICE_RECORDING_OPTIONS } from '../lib/recording-options'
import { createCloudEngine } from './cloud-engine'
import { createExpoRecorderPort } from './expo-recorder-port'

describe('[expo recorder port]', () => {
  beforeEach(() => {
    mocks.record.mockReset()
  })

  it('Given a start, should record until the engine stops it, with no native duration limit that could end the file behind the engine', () => {
    createExpoRecorderPort().start()

    expect(mocks.record).toHaveBeenCalledTimes(1)
    expect(mocks.record).toHaveBeenCalledWith()
  })

  it('Given the prepare, should hand the recorder the voice options so expo-audio applies the platform format, AAC in m4a, not the native default', async () => {
    await createExpoRecorderPort().prepare()

    expect(mocks.prepare).toHaveBeenCalledWith(VOICE_RECORDING_OPTIONS)
    expect(VOICE_RECORDING_OPTIONS.android).toMatchObject({ outputFormat: 'mpeg4', audioEncoder: 'aac' })
  })
})

describe('[expo recorder port] with the cloud engine, when the native stop outlives the deadline', () => {
  const events = () => ({
    onPermissionPending: vi.fn(),
    onListening: vi.fn(),
    onLevel: vi.fn(),
    onFinal: vi.fn(),
    onTranscribing: vi.fn(),
    onLimitReached: vi.fn(),
    onError: vi.fn(),
  })

  beforeEach(() => {
    vi.useFakeTimers()
    mocks.move.mockReset().mockImplementation(async () => VOICE_FILE)
  })

  afterEach(() => {
    mocks.nativeStop = async () => {}
    vi.useRealTimers()
  })

  it('Given the stop timing out and the recorder released, should delete the recording by its captured path, then delete the late file without reading the released recorder', async () => {
    let finishNativeStop: () => void = () => {}
    mocks.nativeStop = () => new Promise<void>((resolve) => (finishNativeStop = resolve))
    const deleteFile = vi.fn(async (_uri: string) => {})
    const upload = vi.fn(async () => 'nunca')
    const engineEvents = events()
    const cloud = createCloudEngine({
      recorder: createExpoRecorderPort(),
      upload,
      deleteFile,
      newIdempotencyKey: () => 'k',
      locale: 'es',
      events: engineEvents,
    })
    await cloud.start()
    void cloud.stop()
    await vi.advanceTimersByTimeAsync(3_000)

    expect(engineEvents.onError).toHaveBeenCalledWith('provider', false)
    expect(deleteFile).toHaveBeenCalledWith(EXPO_FILE)

    finishNativeStop()
    await vi.advanceTimersByTimeAsync(0)

    expect(mocks.move).toHaveBeenCalledWith(EXPO_FILE)
    expect(deleteFile).toHaveBeenCalledWith(VOICE_FILE)
    expect(upload).not.toHaveBeenCalled()
  })

  it('Given a stop in time, should move the recording it prepared and hand that path on', async () => {
    const port = createExpoRecorderPort()
    await port.prepare()
    port.start()

    await expect(port.stop()).resolves.toEqual({ uri: VOICE_FILE, durationMs: 1000 })
    expect(mocks.move).toHaveBeenCalledWith(EXPO_FILE)
  })
})
