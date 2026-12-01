import { useCallback, useEffect, useRef, useState } from 'react'
import { duration } from '@tides/styleguide'
import type { ComposerValues } from '../lib/composer-seed'
import type { ComposerPage } from './use-composer-values'

type DiscardedValues = Pick<ComposerValues, 'mood' | 'intensity' | 'note'>

type UseDraftDiscardArgs = {
  page: ComposerPage
  values: ComposerValues
  update: (patch: Partial<ComposerValues>) => void
  setHasDraft: (hasDraft: boolean) => void
  clear: () => void
}

const sameValues = (a: DiscardedValues, b: DiscardedValues) =>
  a.mood === b.mood && a.intensity === b.intensity && a.note === b.note

export const useDraftDiscard = ({ page, values, update, setHasDraft, clear }: UseDraftDiscardArgs) => {
  const { entry, baseline } = page
  const [undoable, setUndoable] = useState(false)
  const discarded = useRef<{ before: DiscardedValues; after: DiscardedValues } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latestClear = useRef(clear)
  latestClear.current = clear

  const stopTimer = useCallback(() => {
    if (timer.current === null) return
    clearTimeout(timer.current)
    timer.current = null
  }, [])

  const settle = useCallback(() => {
    stopTimer()
    if (discarded.current === null) return
    discarded.current = null
    setUndoable(false)
    latestClear.current()
  }, [stopTimer])

  const discard = () => {
    settle()
    const before = { mood: values.mood, intensity: values.intensity, note: values.note }
    const after: DiscardedValues = entry === null
      ? { mood: values.mood, intensity: values.intensity, note: '' }
      : { mood: baseline.mood, intensity: baseline.intensity, note: baseline.note }
    discarded.current = { before, after }
    setUndoable(true)
    setHasDraft(false)
    update(after)
    timer.current = setTimeout(settle, duration.threadUndoHold)
  }

  const undo = () => {
    stopTimer()
    if (discarded.current === null) return
    const { before } = discarded.current
    discarded.current = null
    setUndoable(false)
    setHasDraft(true)
    update(before)
  }

  const movedOn = discarded.current !== null && !sameValues(discarded.current.after, values)
  useEffect(() => {
    if (movedOn) settle()
  }, [movedOn, settle])

  useEffect(() => settle, [settle])

  return { undoable, discard, undo, settle } as const
}
