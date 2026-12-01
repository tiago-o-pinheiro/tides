import { type Models } from '@tides/models'

// `entryCount` is the only arm a fresh install of a returning user can satisfy:
// `GET /me` runs at boot, while today's entry and the gathering high-water
// record stay empty until they check in or open Journey.
export const resolveHasCheckIns = (
  user: Models.User | null,
  todayEntryPresent: boolean,
  gatheringCount: number,
): boolean => todayEntryPresent || gatheringCount > 0 || (user?.entryCount ?? 0) > 0
