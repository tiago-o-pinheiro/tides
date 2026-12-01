import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { type SupportedLocale } from '@tides/translations'
import { createVoiceEngine } from '../engine/create-voice-engine'
import { IDLE_VOICE_SESSION, reduceVoiceSession } from '../lib/voice-session-state'
import {
  type VoiceCapability,
  type VoiceEngine,
  type VoiceEngineEvents,
  type VoiceSessionState,
} from '../voice.types'

export type VoiceSessionActions = {
  start: () => Promise<void>
  stop: () => Promise<void>
  cancel: () => Promise<void>
  retry: () => Promise<void>
}

const LEVEL_EPSILON = 0.02

export const useVoiceSession = (
  capability: VoiceCapability,
  locale: SupportedLocale,
  onLevelSample?: (level: number) => void,
): { state: VoiceSessionState; level: number; actions: VoiceSessionActions } => {
  const [state, dispatch] = useReducer(reduceVoiceSession, IDLE_VOICE_SESSION)
  const [level, setLevel] = useState(0)
  const engineRef = useRef<VoiceEngine | null>(null)
  const sessionRef = useRef(0)
  const startingRef = useRef(false)
  const permissionPendingRef = useRef(false)
  const shutdownRef = useRef<Promise<void>>(Promise.resolve())
  const levelSampleRef = useRef(onLevelSample)
  levelSampleRef.current = onLevelSample

  const releaseEngine = useCallback(async (): Promise<void> => {
    sessionRef.current += 1
    startingRef.current = false
    permissionPendingRef.current = false
    const engine = engineRef.current
    engineRef.current = null
    setLevel(0)
    const closing = engine ? engine.cancel() : Promise.resolve()
    shutdownRef.current = Promise.all([shutdownRef.current, closing]).then(() => undefined, () => undefined)
    await closing
  }, [])

  const start = useCallback(async (): Promise<void> => {
    if (capability === 'none') return
    dispatch({ type: 'begin' })
    const previous = engineRef.current
    sessionRef.current += 1
    engineRef.current = null
    setLevel(0)
    startingRef.current = true
    permissionPendingRef.current = false
    const session = sessionRef.current
    const closing = previous ? previous.cancel() : Promise.resolve()
    shutdownRef.current = Promise.all([shutdownRef.current, closing]).then(() => undefined, () => undefined)
    await shutdownRef.current
    if (sessionRef.current !== session) return
    const live = (): boolean => sessionRef.current === session
    const events: VoiceEngineEvents = {
      onPermissionPending: (pending) => {
        if (live()) permissionPendingRef.current = pending
      },
      onListening: () => live() && dispatch({ type: 'listening' }),
      onLevel: (next) => {
        if (!live()) return
        levelSampleRef.current?.(next)
        setLevel((previous) => (Math.abs(next - previous) >= LEVEL_EPSILON || next === 0 ? next : previous))
      },
      onFinal: (text) => live() && dispatch({ type: 'final', text }),
      onTranscribing: () => live() && dispatch({ type: 'transcribing' }),
      onLimitReached: () => live() && dispatch({ type: 'limit-reached' }),
      onError: (error, canRetry) => live() && dispatch({ type: 'error', error, canRetry }),
    }
    const engine = createVoiceEngine(locale, events)
    engineRef.current = engine
    startingRef.current = true
    try {
      await engine.start()
    } finally {
      if (engineRef.current === engine) startingRef.current = false
    }
  }, [capability, locale, releaseEngine])

  const stop = useCallback(async (): Promise<void> => {
    const engine = engineRef.current
    if (engine === null) return
    try {
      await engine.stop()
    } catch {
      if (engineRef.current === engine) dispatch({ type: 'error', error: 'provider', canRetry: false })
    }
  }, [])

  const cancel = useCallback(async (): Promise<void> => {
    await releaseEngine()
    dispatch({ type: 'reset' })
  }, [releaseEngine])

  const retry = useCallback(async (): Promise<void> => {
    await engineRef.current?.retry()
  }, [])

  const statusRef = useRef(state.status)
  statusRef.current = state.status

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'background' || permissionPendingRef.current) return
      if (statusRef.current === 'listening') void stop()
      else if (startingRef.current) void cancel()
    })
    return () => subscription.remove()
  }, [stop, cancel])

  useEffect(
    () => () => {
      sessionRef.current += 1
      void engineRef.current?.cancel()
    },
    [],
  )

  return { state, level, actions: { start, stop, cancel, retry } }
}
