import { useCallback, useEffect, useRef, useState } from 'react'
import { duration } from '@tides/styleguide'

export type LetGoPhase = 'open' | 'letting-go' | 'fading'

type UseLetGoArgs = {
  id: string
  lettingGoId: string | null
  active: boolean
  onStart: (id: string) => void
  commit: () => Promise<boolean>
}

export const useLetGo = ({ id, lettingGoId, active, onStart, commit }: UseLetGoArgs) => {
  const [phase, setPhase] = useState<LetGoPhase>('open')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const committing = useRef(false)
  const latestCommit = useRef(commit)
  latestCommit.current = commit
  const isActive = useRef(active)
  isActive.current = active

  const clearTimer = useCallback(() => {
    if (timer.current === null) return
    clearTimeout(timer.current)
    timer.current = null
  }, [])

  const settle = useCallback(async () => {
    clearTimer()
    if (committing.current) return
    if (!isActive.current) {
      setPhase('open')
      return
    }
    committing.current = true
    setPhase('fading')
    const committed = await latestCommit.current()
    committing.current = false
    if (!committed) setPhase('open')
  }, [clearTimer])

  const letGo = useCallback(() => {
    if (committing.current) return
    clearTimer()
    setPhase('letting-go')
    onStart(id)
    timer.current = setTimeout(() => void settle(), duration.threadUndoHold)
  }, [clearTimer, id, onStart, settle])

  const undo = useCallback(() => {
    if (committing.current) return
    clearTimer()
    setPhase('open')
  }, [clearTimer])

  useEffect(() => {
    if (phase === 'letting-go' && lettingGoId !== id) void settle()
  }, [phase, lettingGoId, id, settle])

  useEffect(() => {
    if (active || phase !== 'letting-go') return
    clearTimer()
    setPhase('open')
  }, [active, phase, clearTimer])

  useEffect(() => clearTimer, [clearTimer])

  return { phase, letGo, undo } as const
}
