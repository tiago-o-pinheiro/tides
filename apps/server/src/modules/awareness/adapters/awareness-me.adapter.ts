import type { Models } from '@tides/models'
import { awarenessConfig } from '../../../services/awareness/config'
import { isAwarenessOfferable, readAwarenessConsent, type AwarenessConsentColumns } from './awareness-consent.adapter'

export const awarenessMeFields = (
  user: AwarenessConsentColumns & {
    birthDate: Date | null
    termsAcceptedVersion?: string | null
    awarenessIntroShownAt?: Date | null
  },
  now: Date = new Date(),
): {
  awarenessConsent: Models.AwarenessConsentStanding
  awarenessOfferable: boolean
  awarenessIntroShown: boolean
} => ({
  awarenessConsent: readAwarenessConsent(user).standing,
  awarenessOfferable: awarenessConfig.enabled() && isAwarenessOfferable(
      { birthDate: user.birthDate, termsAcceptedVersion: user.termsAcceptedVersion ?? null },
      now,
    ),
  awarenessIntroShown: (user.awarenessIntroShownAt ?? null) !== null,
})
