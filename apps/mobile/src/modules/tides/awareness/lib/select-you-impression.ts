import { type Models } from '@tides/models'

export const selectYouImpression = (
  view: Models.AwarenessView | null | undefined,
): Models.AwarenessImpression | null => {
  const impressions = view?.impressions ?? []
  return (
    impressions.find((impression) => impression.state === 'unverified') ??
    impressions.find((impression) => impression.state === 'confirmed') ??
    null
  )
}
