import { useState } from 'react'
import { type Models } from '@tides/models'

export type SurfaceOrigin = 'ecos' | 'diary' | 'today'

export type SurfacePage =
  | { kind: 'sky' }
  | { kind: 'weekly'; weekly: Models.InsightItem }
  | { kind: 'day'; entryId: string }
  | { kind: 'label'; labelId: string }
  | { kind: 'reply'; entryId: string; turn: 1 | 2 }
  | { kind: 'dream'; dreamId: string }
  | { kind: 'dream-compose'; nightDayKey: string; dream: Models.DreamEntry | null }

type SurfaceRoot = { origin: SurfaceOrigin; page?: SurfacePage }

const samePage = (left: SurfacePage, right: SurfacePage) => {
  if (left.kind !== right.kind) return false
  switch (left.kind) {
    case 'day': return right.kind === 'day' && left.entryId === right.entryId
    case 'label': return right.kind === 'label' && left.labelId === right.labelId
    case 'reply': return right.kind === 'reply' && left.entryId === right.entryId && left.turn === right.turn
    case 'weekly': return right.kind === 'weekly' && left.weekly.id === right.weekly.id
    case 'sky': return true
    case 'dream': return right.kind === 'dream' && left.dreamId === right.dreamId
    case 'dream-compose': return right.kind === 'dream-compose' && left.nightDayKey === right.nightDayKey
  }
}

const pushPage = (pages: SurfacePage[], page: SurfacePage) => {
  const index = pages.findIndex((previous) => samePage(previous, page))
  return index < 0 ? [...pages, page] : pages.slice(0, index + 1)
}

export const useDaySurfaceStack = (initial: SurfaceRoot) => {
  const [state, setState] = useState(() => ({
    origin: initial.origin,
    pages: initial.page ? [initial.page] : [],
  }))
  const back = (toRoot = false) => {
    setState((previous) => ({ ...previous, pages: toRoot ? [] : previous.pages.slice(0, -1) }))
    return !toRoot && state.pages.length > 1
  }
  const push = (page: SurfacePage) => setState((previous) => ({
    ...previous, pages: pushPage(previous.pages, page),
  }))
  return {
    origin: state.origin,
    pages: state.pages,
    back,
    push: {
      open: (origin: SurfaceOrigin, page: SurfacePage) => setState({ origin, pages: [page] }),
      label: (labelId: string) => push({ kind: 'label', labelId }),
      day: (entryId: string) => push({ kind: 'day', entryId }),
      sky: () => push({ kind: 'sky' }),
      dream: (dreamId: string) => push({ kind: 'dream', dreamId }),
      compose: (nightDayKey: string, dream: Models.DreamEntry | null = null) =>
        push({ kind: 'dream-compose', nightDayKey, dream }),
      weekly: (weekly: Models.InsightItem) => push({ kind: 'weekly', weekly }),
      reply: (entryId: string, turn: 1 | 2) => setState((previous) => ({
        ...previous,
        pages: [...pushPage(previous.pages, { kind: 'day', entryId }), { kind: 'reply', entryId, turn }],
      })),
    },
  } as const
}
