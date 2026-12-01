import { type Models } from '@tides/models'

export type ReviewGroups = {
  shifting: readonly Models.AwarenessImpression[]
  holding: readonly Models.AwarenessImpression[]
}

export const groupImpressions = (
  impressions: readonly Models.AwarenessImpression[],
): ReviewGroups => ({
  shifting: impressions.filter((impression) => impression.group === 'shifting'),
  holding: impressions.filter((impression) => impression.group === 'holding'),
})
