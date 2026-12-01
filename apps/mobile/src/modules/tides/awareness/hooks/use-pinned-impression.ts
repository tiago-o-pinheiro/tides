import { useRef } from 'react'
import { type Models } from '@tides/models'

type SelectImpression = (view: Models.AwarenessView) => Models.AwarenessImpression | null

export const usePinnedImpression = (
  view: Models.AwarenessView,
  isBusy: boolean,
  select: SelectImpression,
): Models.AwarenessImpression | null => {
  const pinned = useRef<Models.AwarenessImpression | null>(null)
  const held = pinned.current
  const live =
    held === null ? undefined : view.impressions.find((impression) => impression.key === held.key)
  const shown = isBusy && held !== null ? (live ?? held) : select(view)
  pinned.current = shown
  return shown
}
