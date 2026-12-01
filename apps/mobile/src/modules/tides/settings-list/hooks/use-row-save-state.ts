import { useCallback, useRef, useState } from 'react'

const SETTLE_PULSE_MS = 900

export type RowFailure = {
  get: (key: string) => string | null
  set: (key: string, draft: string) => void
  clear: (key: string) => void
}

export const useRowSaveState = () => {
  const [savingKeys, setSavingKeys] = useState<ReadonlySet<string>>(new Set())
  const [failedDrafts, setFailedDrafts] = useState<ReadonlyMap<string, string>>(new Map())
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  const addKey = useCallback((key: string) => {
    setSavingKeys((prev) => (prev.has(key) ? prev : new Set(prev).add(key)))
  }, [])

  const removeKey = useCallback((key: string) => {
    setSavingKeys((prev) => {
      if (!prev.has(key)) return prev
      const next = new Set(prev)
      next.delete(key)
      return next
    })
  }, [])

  const track = useCallback(
    (key: string, task: () => Promise<unknown>) => {
      addKey(key)
      void task().finally(() => removeKey(key))
    },
    [addKey, removeKey],
  )

  const pulse = useCallback(
    (key: string) => {
      const existing = timers.current.get(key)
      if (existing) clearTimeout(existing)
      addKey(key)
      timers.current.set(
        key,
        setTimeout(() => {
          removeKey(key)
          timers.current.delete(key)
        }, SETTLE_PULSE_MS),
      )
    },
    [addKey, removeKey],
  )

  const isSaving = useCallback((key: string) => savingKeys.has(key), [savingKeys])

  const failure: RowFailure = {
    get: useCallback((key: string) => failedDrafts.get(key) ?? null, [failedDrafts]),
    set: useCallback((key: string, draft: string) => {
      setFailedDrafts((prev) => {
        const next = new Map(prev)
        next.set(key, draft)
        return next
      })
    }, []),
    clear: useCallback((key: string) => {
      setFailedDrafts((prev) => {
        if (!prev.has(key)) return prev
        const next = new Map(prev)
        next.delete(key)
        return next
      })
    }, []),
  }

  return { isSaving, track, pulse, failure } as const
}
