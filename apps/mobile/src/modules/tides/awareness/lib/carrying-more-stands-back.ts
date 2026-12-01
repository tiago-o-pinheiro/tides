import { type Models } from '@tides/models'

export const carryingMoreStandsBack = (view: Models.AwarenessView | null | undefined): boolean =>
  view?.enabled === true &&
  view.impressions.some((impression) => impression.sentence.template === 'shift.heavier')
