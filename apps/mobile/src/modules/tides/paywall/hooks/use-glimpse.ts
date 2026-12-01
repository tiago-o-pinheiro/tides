import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { useLanguageContext } from '../../../language/language-context'
import { fetchGlimpse, recordGlimpseShown } from '../lib/glimpse-api'

const NOTE_SETTLE_MS = 2600

let sessionGlimpseShown = false

export const resetSessionGlimpse = (): void => {
  sessionGlimpseShown = false
}

const shownTuplesOf = (
  items: Models.InsightItem[],
): Models.GlimpseShownItem[] =>
  items.flatMap((item) => {
    const ctx = item.contextJson
    if (
      ctx === undefined ||
      typeof ctx.eventKey !== 'string' ||
      typeof ctx.templateId !== 'string'
    ) {
      return []
    }
    return [
      {
        eventKey: ctx.eventKey,
        templateId: ctx.templateId,
        phase: typeof ctx.phase === 'string' ? ctx.phase : null,
      },
    ]
  })

type UseGlimpseResult = {
  active: boolean
  items: Models.InsightItem[]
  noteVisible: boolean
  markShown: () => void
  setContentEndInView: (inView: boolean) => void
}

export const useGlimpse = (
  surface: Models.GlimpseSurface,
  enabled: boolean,
): UseGlimpseResult => {
  const { language } = useLanguageContext()
  const sessionLatchAtMountRef = useRef(sessionGlimpseShown)
  const canFetch = enabled && !sessionLatchAtMountRef.current

  const query = useQuery<Models.GlimpseResult>({
    queryKey: ['glimpse', surface, language],
    enabled: canFetch,
    queryFn: () => fetchGlimpse(surface, language),
  })

  const [revealedItems, setRevealedItems] = useState<Models.InsightItem[] | null>(
    null,
  )

  const result = query.data
  useEffect(() => {
    if (!canFetch || revealedItems !== null) return
    if (result?.eligible === true && result.items.length > 0) {
      setRevealedItems(result.items)
    }
  }, [canFetch, revealedItems, result])

  // An invalidation empties the entry's data; a refetch keeps it. Dropping the
  // revealed items here is what lets a layer-off toggle take a glimpse that is
  // already on screen with it, instead of stranding it until the next mount.
  useEffect(() => {
    if (result === undefined) setRevealedItems(null)
  }, [result])

  const active = enabled && revealedItems !== null

  const [noteVisible, setNoteVisible] = useState(false)
  const shownRef = useRef(false)
  const activeRef = useRef(active)
  activeRef.current = active
  const noteVisibleRef = useRef(false)
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const markShown = useCallback(() => {
    if (shownRef.current || revealedItems === null) return
    shownRef.current = true
    sessionGlimpseShown = true
    void recordGlimpseShown(surface, shownTuplesOf(revealedItems))
  }, [surface, revealedItems])

  const setContentEndInView = useCallback((inView: boolean) => {
    if (!activeRef.current || noteVisibleRef.current) return
    if (!inView) {
      if (settleTimerRef.current !== null) {
        clearTimeout(settleTimerRef.current)
        settleTimerRef.current = null
      }
      return
    }
    if (settleTimerRef.current !== null) return
    settleTimerRef.current = setTimeout(() => {
      settleTimerRef.current = null
      noteVisibleRef.current = true
      setNoteVisible(true)
    }, NOTE_SETTLE_MS)
  }, [])

  useEffect(
    () => () => {
      if (settleTimerRef.current !== null) clearTimeout(settleTimerRef.current)
    },
    [],
  )

  return {
    active,
    items: active && revealedItems !== null ? revealedItems : [],
    noteVisible,
    markShown,
    setContentEndInView,
  }
}
