import { type Models } from '@tides/models'

export const isAwarenessDoorVisible = (
  view: Models.AwarenessView | null | undefined,
  hasCheckedIn: boolean,
): boolean => view?.enabled === true && hasCheckedIn

export const hasCheckedIn = (
  affectFieldEntryCount: number,
  journeyEntries: readonly unknown[] | null,
): boolean => affectFieldEntryCount > 0 || (journeyEntries?.length ?? 0) > 0

export const isAwarenessInvitable = (facts: {
  offerable: boolean | undefined
  consent: Models.AwarenessConsentStanding | undefined
  hasCheckedIn: boolean
  dismissed: boolean
}): boolean =>
  facts.offerable === true &&
  (facts.consent ?? 'never-chosen') === 'never-chosen' &&
  facts.hasCheckedIn &&
  !facts.dismissed
