
import { useCallback, useMemo, useState } from 'react'

const HHMM_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/

const padTwo = (n: number): string => (n < 10 ? `0${n}` : String(n))

const parseInitial = (
  raw: string | null,
): { hour: number | null; minute: number | null } => {
  if (raw === null) return { hour: null, minute: null }
  const trimmed = raw.trim()
  if (trimmed.length === 0) return { hour: null, minute: null }
  const match = HHMM_RE.exec(trimmed)
  if (!match) return { hour: null, minute: null }
  const h = Number(match[1])
  const m = Number(match[2])
  if (!Number.isFinite(h) || !Number.isFinite(m)) {
    return { hour: null, minute: null }
  }
  return { hour: h, minute: m }
}

export type UseBirthTimeInputOptions = {
  initial: string | null
  onCommit: (next: string | null) => void
}

export type UseBirthTimeInputReturn = {
  hour: number | null
  minute: number | null
  setHour: (h: number) => void
  setMinute: (m: number) => void
  isSet: boolean
  normalizedValue: string | null
  commit: () => void
  clear: () => void
}

export const useBirthTimeInput = (
  options: UseBirthTimeInputOptions,
): UseBirthTimeInputReturn => {
  const { initial, onCommit } = options
  const initialParsed = useMemo(() => parseInitial(initial), [initial])
  const [hour, setHourState] = useState<number | null>(initialParsed.hour)
  const [minute, setMinuteState] = useState<number | null>(initialParsed.minute)

  const setHour = useCallback((next: number) => {
    setHourState(next)
  }, [])

  const setMinute = useCallback((next: number) => {
    setMinuteState(next)
  }, [])

  const isSet = hour !== null && minute !== null

  const normalizedValue = useMemo<string | null>(() => {
    if (hour === null || minute === null) return null
    return `${padTwo(hour)}:${padTwo(minute)}`
  }, [hour, minute])

  const commit = useCallback(() => {
    onCommit(normalizedValue)
  }, [normalizedValue, onCommit])

  const clear = useCallback(() => {
    setHourState(null)
    setMinuteState(null)
    onCommit(null)
  }, [onCommit])

  return {
    hour,
    minute,
    setHour,
    setMinute,
    isSet,
    normalizedValue,
    commit,
    clear,
  }
}
