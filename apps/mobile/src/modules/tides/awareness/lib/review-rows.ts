import { type Models } from '@tides/models'
import { spacing } from '@tides/styleguide'
import { type ReviewGroups } from './review-groups'

export type ReviewRow = {
  impression: Models.AwarenessImpression
  gapAbove: number
}

export const reviewRows = ({ shifting, holding }: ReviewGroups): readonly ReviewRow[] =>
  [...shifting, ...holding].map((impression, index) => ({
    impression,
    gapAbove: index === 0 ? 0 : spacing[4],
  }))
