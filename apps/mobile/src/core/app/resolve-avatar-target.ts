import { type Models } from '@tides/models'
import { hasNatalInputs } from '../../modules/tides/you/lib/has-natal-inputs'

export type AvatarTarget = 'you' | 'settings'

export const resolveAvatarTarget = (
  user: Models.User | null,
  astrologyEnabled: boolean,
  hasCheckIns: boolean,
): AvatarTarget => {
  if (user === null) return 'settings'
  if (hasCheckIns) return 'you'
  return hasNatalInputs(user) && astrologyEnabled ? 'you' : 'settings'
}
