import { useCallback, useEffect, useRef, useState } from 'react'
import { Keyboard, Linking } from 'react-native'
import type { InputMode } from '@tides/ui'
import { useLanguage } from '../../../../language'
import { purgeVoiceRecordings, useVoiceCapability, useVoiceSession, type VoiceSessionState } from '../../../../voice'
import { useLevelSource } from './use-level-source'
import { useSpokenWordsInsert } from './use-spoken-words-insert'
import { useWaitingLine } from './use-waiting-line'

type UseVoiceEntryArgs = {
  note: string
  onChangeNote: (note: string) => void
}

export type VoicePanelModel = {
  state: VoiceSessionState
  level: ReturnType<typeof useLevelSource>['level']
  asking: boolean
  slow: boolean
  timedOut: boolean
  overflowed: boolean
  start: () => void
  stop: () => void
  retry: () => void
  writeInstead: () => void
  openSettings: () => void
}

export const useVoiceEntry = ({ note, onChangeNote }: UseVoiceEntryArgs) => {
  const { language } = useLanguage()
  const capability = useVoiceCapability()
  const [mode, setMode] = useState<InputMode>('write')
  const [asking, setAsking] = useState(false)
  const askingRef = useRef(false)
  const startId = useRef(0)
  const sampleRef = useRef<(value: number) => void>(() => {})
  const { state, actions } = useVoiceSession(capability, language, (value) => sampleRef.current(value))
  const live = useLevelSource(state.status === 'listening')
  sampleRef.current = live.pushSample
  const overflowed = useSpokenWordsInsert({ state, note, onChangeNote, onNothingHeard: () => void actions.cancel() })
  const { slow, timedOut } = useWaitingLine(state.status === 'transcribing')

  useEffect(() => () => void purgeVoiceRecordings(), [])

  const start = useCallback(() => {
    if (capability === 'none') return
    startId.current += 1
    const id = startId.current
    askingRef.current = true
    setAsking(true)
    void actions.start().finally(() => {
      if (startId.current !== id) return
      askingRef.current = false
      setAsking(false)
    })
  }, [actions, capability])

  const changeMode = useCallback(
    (next: InputMode) => {
      if (next === 'speak') {
        Keyboard.dismiss()
        if (state.status === 'done' || state.status === 'error') void actions.cancel()
      } else {
        const wasStarting = askingRef.current
        startId.current += 1
        askingRef.current = false
        setAsking(false)
        if (wasStarting) void actions.cancel()
        else if (state.status === 'listening') void actions.stop()
      }
      setMode(next)
    },
    [actions, state.status],
  )

  const writeInstead = useCallback(() => {
    void actions.cancel()
    setMode('write')
  }, [actions])

  const sessionActive = state.status !== 'idle' || asking
  const available = capability === 'cloud' || sessionActive
  const panel: VoicePanelModel | null = available
    ? {
        state,
        level: live.level,
        asking,
        slow,
        timedOut,
        overflowed,
        start,
        stop: () => void actions.stop(),
        retry: () => void actions.retry(),
        writeInstead,
        openSettings: () => void Linking.openSettings(),
      }
    : null

  return { panel, mode, changeMode } as const
}
