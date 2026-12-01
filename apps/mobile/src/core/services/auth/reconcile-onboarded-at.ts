import { Models } from '@tides/models'

export const reconcileOnboardedAt = (
  current: Models.User | null,
  incoming: Models.User,
): Models.User => {
  if (current && current.onboardedAt !== null && incoming.onboardedAt === null) {
    return { ...incoming, onboardedAt: current.onboardedAt }
  }
  return incoming
}
