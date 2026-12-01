import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'
import { VOICE_LIMITS } from '@tides/models'
import { VoiceUploadError } from '../voice-upload-error'
import type { VoiceUploadRequest } from '../voice.api'
import { type VoiceEngineEvents } from '../voice.types'
import { createCloudEngine, type ForegroundPort, type RecorderPort } from './cloud-engine'

const FILE = 'file:///cache/recording.m4a'

const createEvents = (): VoiceEngineEvents => ({
  onPermissionPending: vi.fn(),
  onListening: vi.fn(),
  onLevel: vi.fn(),
  onFinal: vi.fn(),
  onTranscribing: vi.fn(),
  onLimitReached: vi.fn(),
  onError: vi.fn(),
})

describe('[cloud engine]', () => {
  let events: VoiceEngineEvents
  let elapsedMs: number
  let metering: number | null
  let recorder: RecorderPort
  let upload: Mock<(request: VoiceUploadRequest) => Promise<string>>
  let deleteFile: Mock<(uri: string) => Promise<void>>
  let keyCount: number

  beforeEach(() => {
    vi.useFakeTimers()
    events = createEvents()
    elapsedMs = 0
    metering = -30
    keyCount = 0
    recorder = {
      requestPermission: vi.fn(async () => true),
      prepare: vi.fn(async () => {}),
      start: vi.fn(),
      stop: vi.fn(async () => ({ uri: FILE, durationMs: elapsedMs })),
      readMetering: () => metering,
      readElapsedMs: () => elapsedMs,
      recordingUri: () => FILE,
      release: vi.fn(async () => {}),
    }
    upload = vi.fn<(request: VoiceUploadRequest) => Promise<string>>(async () => '  hoy me siento tranquila  ')
    deleteFile = vi.fn<(uri: string) => Promise<void>>(async () => {})
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const engine = (foreground?: ForegroundPort) =>
    createCloudEngine({
      ...(foreground ? { foreground } : {}),
      recorder,
      upload,
      deleteFile,
      newIdempotencyKey: () => `key-${(keyCount += 1)}`,
      locale: 'es',
      events,
    })

  it('Given the permission prompt, should report it pending until the answer and record only after it', async () => {
    let answer: (granted: boolean) => void = () => {}
    recorder.requestPermission = vi.fn(() => new Promise<boolean>((resolve) => (answer = resolve)))
    const starting = engine().start()
    await vi.advanceTimersByTimeAsync(0)

    expect(events.onPermissionPending).toHaveBeenCalledTimes(1)
    expect(events.onPermissionPending).toHaveBeenLastCalledWith(true)
    expect(recorder.start).not.toHaveBeenCalled()

    answer(true)
    await starting

    expect(events.onPermissionPending).toHaveBeenLastCalledWith(false)
    expect(recorder.start).toHaveBeenCalledTimes(1)
    expect(events.onListening).toHaveBeenCalledTimes(1)
  })

  describe('the foreground after the permission answer', () => {
    const fakeForeground = (initiallyActive: boolean) => {
      const state = { active: initiallyActive, resolveWait: (_active: boolean) => {}, aborted: 0, waits: 0 }
      const port: ForegroundPort = {
        isActive: () => state.active,
        waitUntilActive: () => {
          state.waits += 1
          return {
            done: new Promise<boolean>((resolve) => (state.resolveWait = resolve)),
            abort: () => {
              state.aborted += 1
              state.resolveWait(false)
            },
          }
        },
      }
      return { state, port }
    }

    const answeringLater = () => {
      let answer: (granted: boolean) => void = () => {}
      recorder.requestPermission = vi.fn(() => new Promise<boolean>((resolve) => (answer = resolve)))
      return (granted: boolean) => answer(granted)
    }

    it('Given the answer granted while the app is still in the background, should not prepare or start until it is active again', async () => {
      const { state, port } = fakeForeground(false)
      const answer = answeringLater()
      const starting = engine(port).start()
      await vi.advanceTimersByTimeAsync(0)
      answer(true)
      await vi.advanceTimersByTimeAsync(0)

      expect(state.waits).toBe(1)
      expect(recorder.prepare).not.toHaveBeenCalled()
      expect(recorder.start).not.toHaveBeenCalled()

      state.active = true
      state.resolveWait(true)
      await starting

      expect(recorder.prepare).toHaveBeenCalledTimes(1)
      expect(recorder.start).toHaveBeenCalledTimes(1)
      expect(events.onListening).toHaveBeenCalledTimes(1)
    })

    it('Given the app already active when the answer arrives, should record at once without waiting', async () => {
      const { state, port } = fakeForeground(true)
      const answer = answeringLater()
      const starting = engine(port).start()
      await vi.advanceTimersByTimeAsync(0)
      answer(true)
      await starting

      expect(state.waits).toBe(0)
      expect(recorder.start).toHaveBeenCalledTimes(1)
    })

    it('Given the answer denied, should report it without waiting for the foreground', async () => {
      const { state, port } = fakeForeground(false)
      const answer = answeringLater()
      const starting = engine(port).start()
      await vi.advanceTimersByTimeAsync(0)
      answer(false)
      await starting

      expect(state.waits).toBe(0)
      expect(events.onError).toHaveBeenCalledWith('permission-denied', false)
    })

    it('Given a cancel while waiting for the foreground, should abort the wait and never record', async () => {
      const { state, port } = fakeForeground(false)
      const answer = answeringLater()
      const cloud = engine(port)
      const starting = cloud.start()
      await vi.advanceTimersByTimeAsync(0)
      answer(true)
      await vi.advanceTimersByTimeAsync(0)
      await cloud.cancel()
      await starting

      expect(state.aborted).toBe(1)
      expect(recorder.prepare).not.toHaveBeenCalled()
      expect(recorder.start).not.toHaveBeenCalled()
      expect(events.onError).not.toHaveBeenCalled()
    })

    it('Given the wait running out, should end the start quietly without recording or reporting an error', async () => {
      const { state, port } = fakeForeground(false)
      const answer = answeringLater()
      const starting = engine(port).start()
      await vi.advanceTimersByTimeAsync(0)
      answer(true)
      await vi.advanceTimersByTimeAsync(0)
      state.resolveWait(false)
      await starting

      expect(recorder.prepare).not.toHaveBeenCalled()
      expect(events.onListening).not.toHaveBeenCalled()
      expect(events.onError).not.toHaveBeenCalled()
    })

    it('Given a cancel landing after the foreground check but before the start continues, should not prepare, and a replacement should record alone', async () => {
      const cloud = engine({
        isActive: vi
          .fn<() => boolean>()
          .mockImplementationOnce(() => {
            void cloud.cancel()
            return true
          })
          .mockReturnValue(true),
        waitUntilActive: () => ({ done: Promise.resolve(true), abort: () => {} }),
      })
      await cloud.start()

      expect(recorder.prepare).not.toHaveBeenCalled()
      expect(recorder.start).not.toHaveBeenCalled()
      expect(recorder.release).not.toHaveBeenCalled()

      await engine().start()

      expect(recorder.start).toHaveBeenCalledTimes(1)
      expect(recorder.release).not.toHaveBeenCalled()
    })

    it('Given a cancel landing right as the recorder starts, should stop and release it and never report listening', async () => {
      const cloud = engine()
      recorder.start = vi.fn(() => void cloud.cancel())
      await cloud.start()

      expect(events.onListening).not.toHaveBeenCalled()
      expect(recorder.stop).toHaveBeenCalledTimes(1)
      expect(recorder.release).toHaveBeenCalledTimes(1)
      expect(upload).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    })

    describe('a cancel that lands as the recorder starts, then a replacement', () => {
      const log: string[] = []
      let finishStop: (result: { uri: string | null; durationMs: number }) => void = () => {}
      let cancelling: Promise<void> = Promise.resolve()

      const arrange = () => {
        log.length = 0
        recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>((resolve) => (finishStop = resolve)))
        recorder.release = vi.fn(async () => void log.push('release'))
        recorder.prepare = vi.fn(async () => void log.push('prepare'))
        const cloud = engine()
        recorder.start = vi.fn(() => {
          log.push('start')
          if (log.filter((entry) => entry === 'start').length === 1) cancelling = cloud.cancel()
        })
        return cloud
      }

      it('Given the old stop still running, should keep the cancel pending and the replacement blocked until the old cleanup is done', async () => {
        const cloud = arrange()
        const starting = cloud.start()
        await vi.advanceTimersByTimeAsync(0)
        let cancelled = false
        void cancelling.then(() => (cancelled = true))
        await vi.advanceTimersByTimeAsync(1000)

        expect(cancelled).toBe(false)
        expect(log).toEqual(['prepare', 'start'])

        finishStop({ uri: FILE, durationMs: 1000 })
        await cancelling
        await starting
        await engine().start()

        expect(log).toEqual(['prepare', 'start', 'release', 'prepare', 'start'])
        expect(deleteFile).toHaveBeenCalledWith(FILE)
      })

      it('Given the old stop hitting its 3 s deadline, should release once the deadline passes and only then let the replacement prepare', async () => {
        const cloud = arrange()
        const starting = cloud.start()
        await vi.advanceTimersByTimeAsync(0)
        let cancelled = false
        void cancelling.then(() => (cancelled = true))
        await vi.advanceTimersByTimeAsync(2900)

        expect(cancelled).toBe(false)
        expect(log).toEqual(['prepare', 'start'])

        await vi.advanceTimersByTimeAsync(200)
        await cancelling
        await starting
        await engine().start()

        expect(log).toEqual(['prepare', 'start', 'release', 'prepare', 'start'])
      })
    })

    it('Given the app leaving the foreground between prepare and start, should release the recorder and never start it', async () => {
      const { state, port } = fakeForeground(true)
      recorder.prepare = vi.fn(async () => {
        state.active = false
      })
      await engine(port).start()

      expect(recorder.start).not.toHaveBeenCalled()
      expect(recorder.release).toHaveBeenCalled()
      expect(events.onListening).not.toHaveBeenCalled()
    })
  })

  it('Given the microphone denied, should report it and never record', async () => {
    recorder.requestPermission = vi.fn(async () => false)
    await engine().start()

    expect(events.onError).toHaveBeenCalledWith('permission-denied', false)
    expect(recorder.start).not.toHaveBeenCalled()
  })

  it('Given recording, should read the metering every 50 ms through the adaptive meter', async () => {
    metering = -50
    await engine().start()
    await vi.advanceTimersByTimeAsync(50)
    expect(events.onLevel).toHaveBeenCalledTimes(1)
    expect(events.onLevel).toHaveBeenLastCalledWith(0)
    metering = -14
    await vi.advanceTimersByTimeAsync(50)

    expect(events.onListening).toHaveBeenCalledTimes(1)
    expect(events.onLevel).toHaveBeenCalledTimes(2)
    expect(vi.mocked(events.onLevel).mock.lastCall?.[0]).toBeGreaterThan(0.9)
  })

  it('Given a second recording after a first one that learned a very quiet floor, should start it with a fresh meter', async () => {
    const cloud = engine()
    metering = -90
    await cloud.start()
    await vi.advanceTimersByTimeAsync(500)
    await cloud.cancel()

    metering = -45
    events.onLevel = vi.fn()
    await cloud.start()
    await vi.advanceTimersByTimeAsync(50)

    expect(events.onLevel).toHaveBeenCalledTimes(1)
    expect(events.onLevel).toHaveBeenLastCalledWith(0)
  })

  it('Given recording, should keep adapting to the room from one poll to the next', async () => {
    const cloud = engine()
    metering = -60
    await cloud.start()
    await vi.advanceTimersByTimeAsync(50)
    metering = -40
    await vi.advanceTimersByTimeAsync(500)

    const levels = vi.mocked(events.onLevel).mock.calls.map(([level]) => level)
    expect(levels.at(-1)).toBeCloseTo((-40 - (-59 + 6)) / 30, 6)
  })

  it('Given a recording stopped, should upload once with the duration and an idempotency key, deliver the exact words and delete the file', async () => {
    const cloud = engine()
    await cloud.start()
    elapsedMs = 42_000
    await cloud.stop()

    expect(events.onTranscribing).toHaveBeenCalledTimes(1)
    expect(upload).toHaveBeenCalledTimes(1)
    expect(upload).toHaveBeenCalledWith({ uri: FILE, durationMs: 42_000, locale: 'es', idempotencyKey: 'key-1' })
    expect(events.onFinal).toHaveBeenCalledWith('hoy me siento tranquila')
    expect(deleteFile).toHaveBeenCalledWith(FILE)
    expect(events.onLevel).toHaveBeenLastCalledWith(0)
  })

  describe('the five-minute cap', () => {
    it('Given the recording reaching the limit, should stop by itself and transcribe what was said', async () => {
      const cloud = engine()
      await cloud.start()
      elapsedMs = VOICE_LIMITS.clientStopSeconds * 1000
      await vi.advanceTimersByTimeAsync(100)

      expect(events.onLimitReached).toHaveBeenCalledTimes(1)
      expect(recorder.stop).toHaveBeenCalledTimes(1)
      expect(upload).toHaveBeenCalledTimes(1)
      expect(events.onFinal).toHaveBeenCalled()
    })

    it('Given 297,900 ms of recording, should keep recording, and stop and upload at 298,000 ms with that duration', async () => {
      const cloud = engine()
      await cloud.start()
      elapsedMs = 297_900
      await vi.advanceTimersByTimeAsync(100)

      expect(events.onLimitReached).not.toHaveBeenCalled()
      expect(recorder.stop).not.toHaveBeenCalled()

      elapsedMs = 298_000
      await vi.advanceTimersByTimeAsync(100)

      expect(events.onLimitReached).toHaveBeenCalledTimes(1)
      expect(upload).toHaveBeenCalledWith(expect.objectContaining({ durationMs: 298_000 }))
      expect(events.onFinal).toHaveBeenCalled()
    })

    it('Given one second before the limit, should keep recording', async () => {
      await engine().start()
      elapsedMs = VOICE_LIMITS.clientStopSeconds * 1000 - 1000
      await vi.advanceTimersByTimeAsync(100)

      expect(events.onLimitReached).not.toHaveBeenCalled()
      expect(recorder.stop).not.toHaveBeenCalled()
    })

    it('Given the limit reached and a later manual stop, should upload only once', async () => {
      const cloud = engine()
      await cloud.start()
      elapsedMs = VOICE_LIMITS.clientStopSeconds * 1000
      await vi.advanceTimersByTimeAsync(100)
      await cloud.stop()

      expect(upload).toHaveBeenCalledTimes(1)
    })
  })

  describe('retry', () => {
    it('Given a provider failure, should keep the file for one retry that reuses the same key', async () => {
      upload.mockRejectedValueOnce(new VoiceUploadError('provider'))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()

      expect(events.onError).toHaveBeenCalledWith('provider', true)
      expect(deleteFile).not.toHaveBeenCalled()

      await cloud.retry()

      expect(upload).toHaveBeenCalledTimes(2)
      expect(upload.mock.calls[1]?.[0]).toMatchObject({ uri: FILE, idempotencyKey: 'key-1' })
      expect(events.onFinal).toHaveBeenCalledWith('hoy me siento tranquila')
      expect(deleteFile).toHaveBeenCalledWith(FILE)
    })

    it('Given a network failure, should report offline, keep the recording for one retry and send it with the same key once back', async () => {
      upload.mockRejectedValueOnce(new VoiceUploadError('offline'))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()

      expect(events.onError).toHaveBeenCalledWith('offline', true)
      expect(deleteFile).not.toHaveBeenCalled()

      await cloud.retry()

      expect(upload.mock.calls[1]?.[0]).toMatchObject({ uri: FILE, idempotencyKey: 'key-1' })
      expect(events.onFinal).toHaveBeenCalledWith('hoy me siento tranquila')
      expect(deleteFile).toHaveBeenCalledWith(FILE)
    })

    it('Given the retry failing too, should delete the file and offer no further retry', async () => {
      upload.mockRejectedValue(new VoiceUploadError('offline'))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()
      await cloud.retry()

      expect(events.onError).toHaveBeenLastCalledWith('offline', false)
      expect(deleteFile).toHaveBeenCalledWith(FILE)

      await cloud.retry()
      expect(upload).toHaveBeenCalledTimes(2)
    })

    it.each(['daily-cap', 'too-long', 'ai-off', 'flag-off'] as const)(
      'Given a %s refusal, should delete the file at once and offer no retry',
      async (kind) => {
        upload.mockRejectedValue(new VoiceUploadError(kind))
        const cloud = engine()
        await cloud.start()
        await cloud.stop()

        expect(events.onError).toHaveBeenCalledWith(kind, false)
        expect(deleteFile).toHaveBeenCalledWith(FILE)
      },
    )

    it('Given an unexpected upload error, should treat it as a provider failure', async () => {
      upload.mockRejectedValueOnce(new Error('boom'))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()

      expect(events.onError).toHaveBeenCalledWith('provider', true)
    })
  })

  describe('cancel during startup', () => {
    it('Given a cancel while the permission prompt is up, should never prepare or start the recorder', async () => {
      let answer: (granted: boolean) => void = () => {}
      recorder.requestPermission = vi.fn(() => new Promise<boolean>((resolve) => (answer = resolve)))
      const cloud = engine()
      const starting = cloud.start()
      await cloud.cancel()
      answer(true)
      await starting

      expect(recorder.prepare).not.toHaveBeenCalled()
      expect(recorder.start).not.toHaveBeenCalled()
      expect(events.onListening).not.toHaveBeenCalled()
    })

    it('Given a cancel while the recorder is preparing, should never start recording and should release it', async () => {
      let ready: () => void = () => {}
      recorder.prepare = vi.fn(() => new Promise<void>((resolve) => (ready = resolve)))
      const cloud = engine()
      const starting = cloud.start()
      await vi.advanceTimersByTimeAsync(0)
      const cancelling = cloud.cancel()
      ready()
      await cancelling
      await starting
      await vi.advanceTimersByTimeAsync(500)

      expect(recorder.start).not.toHaveBeenCalled()
      expect(recorder.release).toHaveBeenCalled()
      expect(events.onListening).not.toHaveBeenCalled()
      expect(upload).not.toHaveBeenCalled()
    })

    it('Given a denial that arrives after a cancel, should not report it', async () => {
      let answer: (granted: boolean) => void = () => {}
      recorder.requestPermission = vi.fn(() => new Promise<boolean>((resolve) => (answer = resolve)))
      const cloud = engine()
      const starting = cloud.start()
      await cloud.cancel()
      answer(false)
      await starting

      expect(events.onError).not.toHaveBeenCalled()
    })
  })

  describe('cleanup', () => {
    it('Given cancel while recording, should stop the recorder, delete the file and never upload', async () => {
      const cloud = engine()
      await cloud.start()
      await cloud.cancel()
      await vi.advanceTimersByTimeAsync(500)

      expect(recorder.stop).toHaveBeenCalledTimes(1)
      expect(deleteFile).toHaveBeenCalledWith(FILE)
      expect(upload).not.toHaveBeenCalled()
      expect(events.onLevel).toHaveBeenLastCalledWith(0)
    })

    it('Given cancel while a failed upload waits for its retry, should delete the file', async () => {
      upload.mockRejectedValueOnce(new VoiceUploadError('provider'))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()
      await cloud.cancel()

      expect(deleteFile).toHaveBeenCalledWith(FILE)
      await cloud.retry()
      expect(upload).toHaveBeenCalledTimes(1)
    })

    it('Given cancel while the upload is in flight, should deliver nothing when it returns', async () => {
      let resolveUpload: (text: string) => void = () => {}
      upload.mockReturnValueOnce(new Promise<string>((resolve) => (resolveUpload = resolve)))
      const cloud = engine()
      await cloud.start()
      const stopping = cloud.stop()
      await vi.advanceTimersByTimeAsync(0)
      await cloud.cancel()
      resolveUpload('late words')
      await stopping

      expect(events.onFinal).not.toHaveBeenCalled()
      expect(deleteFile).toHaveBeenCalledWith(FILE)
    })

    it('Given a cancel while the recorder is stopping, should delete the finished file and never upload it', async () => {
      let finished: (result: { uri: string | null; durationMs: number }) => void = () => {}
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>((resolve) => (finished = resolve)))
      const cloud = engine()
      await cloud.start()
      const stopping = cloud.stop()
      await vi.advanceTimersByTimeAsync(0)
      const cancelling = cloud.cancel()
      finished({ uri: FILE, durationMs: 5000 })
      await cancelling
      await stopping

      expect(upload).not.toHaveBeenCalled()
      expect(deleteFile).toHaveBeenCalledWith(FILE)
      expect(events.onTranscribing).not.toHaveBeenCalled()
    })

    it('Given a cancel while the recorder is stopping and then failing, should report nothing', async () => {
      let fail: (error: Error) => void = () => {}
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>((_resolve, reject) => (fail = reject)))
      const cloud = engine()
      await cloud.start()
      const stopping = cloud.stop()
      await vi.advanceTimersByTimeAsync(0)
      const cancelling = cloud.cancel()
      fail(new Error('native'))
      await cancelling
      await stopping

      expect(events.onError).not.toHaveBeenCalled()
    })

    it('Given a recorder stop that never returns, should release the recorder and report a provider error after a bounded wait', async () => {
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>(() => {}))
      const cloud = engine()
      await cloud.start()
      const stopping = cloud.stop()
      await vi.advanceTimersByTimeAsync(2_999)
      expect(events.onError).not.toHaveBeenCalled()

      await vi.advanceTimersByTimeAsync(1)
      await stopping

      expect(recorder.release).toHaveBeenCalled()
      expect(events.onError).toHaveBeenCalledWith('provider', false)
      expect(upload).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    })

    it('Given a stop that never returns, should delete the recording by the path captured before the stop', async () => {
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>(() => {}))
      const cloud = engine()
      await cloud.start()
      void cloud.stop()
      await vi.advanceTimersByTimeAsync(3_000)

      expect(deleteFile).toHaveBeenCalledWith(FILE)
    })

    it('Given a stalled stop and a stalled release, should still report the error at the stop deadline', async () => {
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>(() => {}))
      recorder.release = vi.fn(() => new Promise<void>(() => {}))
      const cloud = engine()
      await cloud.start()
      void cloud.stop()
      await vi.advanceTimersByTimeAsync(3_000)

      expect(recorder.release).toHaveBeenCalled()
      expect(events.onError).toHaveBeenCalledWith('provider', false)
    })

    it('Given a failed stop and a stalled release, should report the error at once', async () => {
      recorder.stop = vi.fn(async () => {
        throw new Error('native')
      })
      recorder.release = vi.fn(() => new Promise<void>(() => {}))
      const cloud = engine()
      await cloud.start()
      void cloud.stop()
      await vi.advanceTimersByTimeAsync(0)

      expect(events.onError).toHaveBeenCalledWith('provider', false)
    })

    it('Given a stalled stop and a stalled release, should let the cancel a restart awaits finish within the bounds and leave no timer', async () => {
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>(() => {}))
      recorder.release = vi.fn(() => new Promise<void>(() => {}))
      const cloud = engine()
      await cloud.start()
      void cloud.stop()
      await vi.advanceTimersByTimeAsync(0)
      let cancelled = false
      void cloud.cancel().then(() => (cancelled = true))
      await vi.advanceTimersByTimeAsync(6_000)

      expect(cancelled).toBe(true)
      expect(events.onError).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    })

    it('Given a cancel while recording and a release that stalls, should still finish the cancel within the bounds', async () => {
      recorder.release = vi.fn(() => new Promise<void>(() => {}))
      const cloud = engine()
      await cloud.start()
      let cancelled = false
      void cloud.cancel().then(() => (cancelled = true))
      await vi.advanceTimersByTimeAsync(3_000)

      expect(cancelled).toBe(true)
      expect(deleteFile).toHaveBeenCalledWith(FILE)
    })

    it('Given a stop that returns in time and a release that stalls, should still upload the words', async () => {
      recorder.release = vi.fn(() => new Promise<void>(() => {}))
      const cloud = engine()
      await cloud.start()
      void cloud.stop()
      await vi.advanceTimersByTimeAsync(3_000)

      expect(upload).toHaveBeenCalledTimes(1)
      expect(events.onFinal).toHaveBeenCalledWith('hoy me siento tranquila')
    })

    it('Given a recorder stop that returns only after the bound, should delete the late file and never upload it', async () => {
      let finished: (result: { uri: string | null; durationMs: number }) => void = () => {}
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>((resolve) => (finished = resolve)))
      const cloud = engine()
      await cloud.start()
      const stopping = cloud.stop()
      await vi.advanceTimersByTimeAsync(3_000)
      await stopping
      finished({ uri: FILE, durationMs: 5000 })
      await vi.advanceTimersByTimeAsync(0)

      expect(deleteFile).toHaveBeenCalledWith(FILE)
      expect(upload).not.toHaveBeenCalled()
    })

    it('Given a cancel while the recorder stop is stalled, should still finish the cancel after the bound', async () => {
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>(() => {}))
      const cloud = engine()
      await cloud.start()
      void cloud.stop()
      await vi.advanceTimersByTimeAsync(0)
      let cancelled = false
      void cloud.cancel().then(() => (cancelled = true))
      await vi.advanceTimersByTimeAsync(3_000)

      expect(cancelled).toBe(true)
      expect(events.onError).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    })

    it('Given the recorder stop returning in time, should leave no deadline running', async () => {
      const cloud = engine()
      await cloud.start()
      await cloud.stop()

      expect(vi.getTimerCount()).toBe(0)
    })

    it('Given a recorder stop that fails, should delete the recording by the path captured before the stop and report a provider error', async () => {
      recorder.stop = vi.fn(async () => {
        throw new Error('native')
      })
      const cloud = engine()
      await cloud.start()
      await cloud.stop()
      await vi.advanceTimersByTimeAsync(0)

      expect(deleteFile).toHaveBeenCalledWith(FILE)
      expect(events.onError).toHaveBeenCalledWith('provider', false)
      expect(upload).not.toHaveBeenCalled()
    })

    it('Given a cancel while the recorder is stopping and then failing, should still delete the recording by its captured path', async () => {
      let fail: (error: Error) => void = () => {}
      recorder.stop = vi.fn(() => new Promise<{ uri: string | null; durationMs: number }>((_resolve, reject) => (fail = reject)))
      const cloud = engine()
      await cloud.start()
      const stopping = cloud.stop()
      await vi.advanceTimersByTimeAsync(0)
      const cancelling = cloud.cancel()
      fail(new Error('native'))
      await cancelling
      await stopping
      await vi.advanceTimersByTimeAsync(0)

      expect(deleteFile).toHaveBeenCalledWith(FILE)
      expect(events.onError).not.toHaveBeenCalled()
    })

    it('Given a cancel while recording whose stop fails, should delete the recording by its captured path', async () => {
      recorder.stop = vi.fn(async () => {
        throw new Error('native')
      })
      const cloud = engine()
      await cloud.start()
      await cloud.cancel()
      await vi.advanceTimersByTimeAsync(0)

      expect(deleteFile).toHaveBeenCalledWith(FILE)
    })

    it('Given a failed stop whose deletion also fails, should still report the provider error', async () => {
      recorder.stop = vi.fn(async () => {
        throw new Error('native')
      })
      deleteFile.mockRejectedValue(new Error('disk'))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()
      await vi.advanceTimersByTimeAsync(0)

      expect(deleteFile).toHaveBeenCalledWith(FILE)
      expect(events.onError).toHaveBeenCalledWith('provider', false)
    })

    it('Given the recorder failing to prepare, should release it and report a provider error', async () => {
      recorder.prepare = vi.fn(async () => {
        throw new Error('busy')
      })
      await engine().start()

      expect(recorder.release).toHaveBeenCalled()
      expect(events.onError).toHaveBeenCalledWith('provider', false)
    })

    it('Given a recorder that produced no file, should report an error and upload nothing', async () => {
      recorder.stop = vi.fn(async () => ({ uri: null, durationMs: 0 }))
      const cloud = engine()
      await cloud.start()
      await cloud.stop()

      expect(upload).not.toHaveBeenCalled()
      expect(events.onError).toHaveBeenCalledWith('provider', false)
    })
  })
})
