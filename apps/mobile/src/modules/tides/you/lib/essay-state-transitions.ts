import { type Models } from '@tides/models'

export type EssayAction = 'keep' | 'unkeep' | 'decline' | 'restore'

export const nextEssayState = (
  essayId: string,
  current: Models.EssayState | null,
  action: EssayAction,
  nowIso: string,
  withholdForWeek = false,
): Models.EssayState => {
  const pinnedAt = current?.pinnedAt ?? null
  const dismissedAt = current?.dismissedAt ?? null
  const releasedAt = current?.releasedAt ?? null
  switch (action) {
    case 'keep':
      return { essayId, pinnedAt: nowIso, dismissedAt: null, releasedAt: null }
    case 'unkeep':
      return {
        essayId,
        pinnedAt: null,
        dismissedAt,
        releasedAt: withholdForWeek ? nowIso : releasedAt,
      }
    case 'decline':
      return { essayId, pinnedAt: null, dismissedAt: nowIso, releasedAt }
    case 'restore':
      return { essayId, pinnedAt, dismissedAt: null, releasedAt }
  }
}

export const settleEssayState = (
  states: readonly Models.EssayState[],
  essayId: string,
  next: Models.EssayState | null,
): Models.EssayState[] => {
  const others = states.filter((state) => state.essayId !== essayId)
  const holdsAnything =
    next !== null &&
    (next.pinnedAt !== null || next.dismissedAt !== null || next.releasedAt !== null)
  return holdsAnything ? [...others, next] : others
}

export const findEssayState = (
  states: readonly Models.EssayState[],
  essayId: string,
): Models.EssayState | null => states.find((state) => state.essayId === essayId) ?? null
