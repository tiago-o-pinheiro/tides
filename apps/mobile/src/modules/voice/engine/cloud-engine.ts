import { VOICE_LIMITS, type VoiceLocale } from '@tides/models'
import { createMeteringLevel } from '../lib/voice-level'
import { type VoiceEngine, type VoiceEngineEvents, type VoiceError } from '../voice.types'
import { VoiceUploadError } from '../voice-upload-error'
import type { VoiceUploadRequest } from '../voice.api'

export type RecorderPort = {
  requestPermission: () => Promise<boolean>
  prepare: () => Promise<void>
  start: () => void
  stop: () => Promise<{ uri: string | null; durationMs: number }>
  readMetering: () => number | null
  readElapsedMs: () => number
  release: () => Promise<void>
  recordingUri: () => string | null
}

export type ForegroundPort = {
  isActive: () => boolean
  waitUntilActive: (timeoutMs: number) => { done: Promise<boolean>; abort: () => void }
}

const ALWAYS_FOREGROUND: ForegroundPort = {
  isActive: () => true,
  waitUntilActive: () => ({ done: Promise.resolve(true), abort: () => {} }),
}

export type CloudEngineDeps = {
  recorder: RecorderPort
  upload: (request: VoiceUploadRequest) => Promise<string>
  deleteFile: (uri: string) => Promise<void>
  newIdempotencyKey: () => string
  locale: VoiceLocale
  events: VoiceEngineEvents
  foreground?: ForegroundPort
}

type PendingUpload = { uri: string; durationMs: number; key: string; attempts: number }
type StopResult = Awaited<ReturnType<RecorderPort['stop']>>

const METERING_POLL_MS = 50
const FOREGROUND_WAIT_MS = 15_000
const RECORDER_STOP_TIMEOUT_MS = 3000
const MAX_ATTEMPTS = 2
const RETRYABLE_ERRORS: readonly VoiceError[] = ['provider', 'offline']

const errorKindOf = (error: unknown): VoiceError =>
  error instanceof VoiceUploadError ? error.kind : 'provider'

export const createCloudEngine = ({
  recorder,
  upload,
  deleteFile,
  newIdempotencyKey,
  locale,
  events,
  foreground = ALWAYS_FOREGROUND,
}: CloudEngineDeps): VoiceEngine => {
  let poll: ReturnType<typeof setInterval> | null = null
  let recording = false
  let pending: PendingUpload | null = null
  let generation = 0
  let abortForegroundWait: (() => void) | null = null
  let abortStart: () => void = () => {}
  let recorderWork: Promise<void> = Promise.resolve()

  const stopPolling = (): void => {
    if (poll !== null) clearInterval(poll)
    poll = null
  }

  const withinDeadline = async <T>(work: Promise<T>): Promise<T | null> => {
    let deadline: ReturnType<typeof setTimeout> | undefined
    const expired = new Promise<null>((resolve) => {
      deadline = setTimeout(() => resolve(null), RECORDER_STOP_TIMEOUT_MS)
    })
    try {
      return await Promise.race([work, expired])
    } finally {
      clearTimeout(deadline)
    }
  }

  const releaseRecorder = async (): Promise<void> => {
    await withinDeadline(recorder.release().catch(() => {}))
  }

  const stopRecorder = async (): Promise<StopResult | null> => {
    const recordedUri = recorder.recordingUri()
    const deleteRecorded = (): void => {
      if (recordedUri !== null) void deleteFile(recordedUri).catch(() => {})
    }
    const stopping = (async () => recorder.stop())()
    try {
      const result = await withinDeadline(stopping)
      if (result === null) {
        deleteRecorded()
        void stopping.then((late) => (late.uri ? deleteFile(late.uri) : undefined)).catch(() => {})
      }
      return result
    } catch (error) {
      deleteRecorded()
      throw error
    }
  }

  const discardPending = async (): Promise<void> => {
    const held = pending
    pending = null
    if (held) await deleteFile(held.uri).catch(() => {})
  }

  const submit = async (): Promise<void> => {
    const held = pending
    if (!held) return
    held.attempts += 1
    const startedGeneration = generation
    try {
      const text = await upload({
        uri: held.uri,
        durationMs: held.durationMs,
        locale,
        idempotencyKey: held.key,
      })
      if (startedGeneration !== generation) return
      await discardPending()
      events.onFinal(text.trim())
    } catch (error) {
      if (startedGeneration !== generation) return
      const kind = errorKindOf(error)
      const canRetry = RETRYABLE_ERRORS.includes(kind) && held.attempts < MAX_ATTEMPTS
      if (!canRetry) await discardPending()
      events.onError(kind, canRetry)
    }
  }

  const finishRecording = async (): Promise<void> => {
    stopPolling()
    if (!recording) return
    recording = false
    const session = generation
    events.onLevel(0)
    const stopped = stopRecorder().catch(() => null)
    const shutdown = stopped.then(releaseRecorder)
    recorderWork = shutdown
    const result = await stopped
    if (result === null) {
      if (session === generation) events.onError('provider', false)
      return
    }
    await shutdown
    if (session !== generation) {
      if (result.uri) await deleteFile(result.uri).catch(() => {})
      return
    }
    if (!result.uri) {
      events.onError('provider', false)
      return
    }
    pending = { uri: result.uri, durationMs: result.durationMs, key: newIdempotencyKey(), attempts: 0 }
    events.onTranscribing()
    await submit()
  }

  const watchLevelAndLimit = (): void => {
    const meter = createMeteringLevel()
    poll = setInterval(() => {
      events.onLevel(meter.next(recorder.readMetering(), METERING_POLL_MS))
      if (recorder.readElapsedMs() >= VOICE_LIMITS.clientStopSeconds * 1000) {
        events.onLimitReached()
        void finishRecording()
      }
    }, METERING_POLL_MS)
  }

  const foregroundBeforeRecording = async (session: number): Promise<boolean> => {
    if (foreground.isActive()) return true
    const wait = foreground.waitUntilActive(FOREGROUND_WAIT_MS)
    abortForegroundWait = wait.abort
    const active = await wait.done
    abortForegroundWait = null
    return active && session === generation
  }

  const runStart = async (session: number, aborted: Promise<null>): Promise<void> => {
    events.onPermissionPending(true)
    const granted = await Promise.race([recorder.requestPermission().finally(() => events.onPermissionPending(false)), aborted])
    if (granted === null || session !== generation) return
    if (!granted) {
      events.onError('permission-denied', false)
      return
    }
    if (!(await foregroundBeforeRecording(session))) return
    if (session !== generation || !foreground.isActive()) return
    try {
      await recorder.prepare()
    } catch {
      await releaseRecorder()
      if (session === generation) events.onError('provider', false)
      return
    }
    if (session !== generation || !foreground.isActive()) {
      await releaseRecorder()
      return
    }
    try {
      recorder.start()
    } catch {
      await releaseRecorder()
      if (session === generation) events.onError('provider', false)
      return
    }
    if (session !== generation) {
      const stopped = await stopRecorder().catch(() => null)
      await releaseRecorder()
      if (stopped?.uri) await deleteFile(stopped.uri).catch(() => {})
      return
    }
    recording = true
    events.onListening()
    watchLevelAndLimit()
  }

  const start = (): Promise<void> => {
    if (recording) return Promise.resolve()
    const aborted = new Promise<null>((resolve) => {
      abortStart = () => resolve(null)
    })
    const operation = runStart(generation, aborted)
    recorderWork = operation.then(() => undefined, () => undefined)
    return operation
  }

  const cancel = async (): Promise<void> => {
    generation += 1
    abortStart()
    abortForegroundWait?.()
    stopPolling()
    if (recording) {
      recording = false
      const shutdown = (async () => {
        const result = await stopRecorder().catch(() => null)
        await releaseRecorder()
        if (result?.uri) await deleteFile(result.uri).catch(() => {})
      })()
      recorderWork = shutdown
    }
    await recorderWork
    await discardPending()
    events.onLevel(0)
  }

  const retry = async (): Promise<void> => {
    if (!pending) return
    events.onTranscribing()
    await submit()
  }

  return { start, stop: finishRecording, cancel, retry }
}
