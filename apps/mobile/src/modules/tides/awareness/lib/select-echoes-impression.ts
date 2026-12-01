import { type Models } from '@tides/models'

export const selectEchoesImpression = (
  view: Models.AwarenessView | null | undefined,
): Models.AwarenessImpression | null => {
  if (!view?.enabled || view.consent !== 'granted') return null
  const key = view.echoes?.key
  if (key === undefined) return null
  const pick = view.impressions.find((impression) => impression.key === key) ?? null
  return pick === null || pick.state === 'set-aside' ? null : pick
}
