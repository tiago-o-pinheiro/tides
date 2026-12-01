import { useCallback, useEffect, useRef, useState } from 'react'
import { type Models } from '@tides/models'
import { apiClient } from '../../../../../core/services/auth'
import { LABEL_PAGE_SIZE } from '../lib/label-page.constants'

type LabelPageStatus = 'loading' | 'ready' | 'error'

type LabelPageState = {
  label: Models.LabelPage['label'] | null
  rows: Models.LabelPageRow[]
  status: LabelPageStatus
}

const INITIAL: LabelPageState = { label: null, rows: [], status: 'loading' }

const pathOf = (labelId: string, cursor: string | undefined) => {
  const query = new URLSearchParams({ limit: String(LABEL_PAGE_SIZE) })
  if (cursor !== undefined) query.set('cursor', cursor)
  return `/labels/${encodeURIComponent(labelId)}/entries?${query.toString()}`
}

const withoutRepeats = (known: Models.LabelPageRow[], incoming: Models.LabelPageRow[]) => {
  const seen = new Set(known.map((row) => row.moodEntryId))
  return [...known, ...incoming.filter((row) => !seen.has(row.moodEntryId))]
}

export const useLabelPage = (labelId: string) => {
  const [state, setState] = useState<LabelPageState>(INITIAL)
  const nextCursor = useRef<string | null | undefined>(undefined)
  const inFlight = useRef(false)
  const generation = useRef(0)

  const load = useCallback(async () => {
    const cursor = nextCursor.current
    if (inFlight.current || cursor === null) return
    inFlight.current = true
    const mine = generation.current
    setState((current) => (current.status === 'error' ? { ...current, status: 'ready' } : current))
    try {
      const page = await apiClient.get<Models.LabelPage>(pathOf(labelId, cursor))
      if (mine !== generation.current) return
      nextCursor.current = page.nextCursor
      setState((current) => ({
        label: page.label,
        rows: withoutRepeats(current.rows, page.rows),
        status: 'ready',
      }))
    } catch {
      if (mine === generation.current) setState((current) => ({ ...current, status: 'error' }))
    } finally {
      if (mine === generation.current) inFlight.current = false
    }
  }, [labelId])

  useEffect(() => {
    generation.current += 1
    inFlight.current = false
    nextCursor.current = undefined
    setState(INITIAL)
    void load()
  }, [load])

  return { label: state.label, rows: state.rows, status: state.status, load } as const
}
