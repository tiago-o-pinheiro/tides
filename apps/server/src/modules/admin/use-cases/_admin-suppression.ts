import type { Models } from '@tides/models'

export const ADMIN_SUPPRESSION_MIN_PEOPLE = 5

export const suppressBelowMinimumPeople = (
  count: number,
  people: number,
): Models.AdminSuppressibleCount =>
  people > 0 && people < ADMIN_SUPPRESSION_MIN_PEOPLE
    ? { suppressed: true }
    : { suppressed: false, count }
