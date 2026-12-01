import { type HazeApi } from '../../../common/components'
import { type TranslateFn } from '../../language'
import { type EmailAuthFailure } from './email-auth-failure'

const HAZE_MS = 4000

// The form isn't wrong, the network is — so these never become inline notes.
export const showNetworkFailureHaze = (
  haze: HazeApi,
  t: TranslateFn,
  failure: EmailAuthFailure,
): boolean => {
  if (failure.kind === 'offline') {
    haze.show({
      message: t('auth.email.error.offline'),
      tone: 'unmet',
      dedupeKey: 'auth.email.offline',
      durationMs: HAZE_MS,
      throttleMs: HAZE_MS,
    })
    return true
  }
  if (failure.kind === 'rate-limited') {
    haze.show({
      message: t('auth.email.error.too-many.haze'),
      tone: 'unmet',
      dedupeKey: 'auth.email.too-many',
      durationMs: HAZE_MS,
      throttleMs: HAZE_MS,
    })
    return true
  }
  return false
}

export const showGenericHaze = (haze: HazeApi, t: TranslateFn): void => {
  haze.show({
    message: t('auth.email.error.generic'),
    tone: 'unmet',
    dedupeKey: 'auth.email.generic',
    durationMs: HAZE_MS,
    throttleMs: HAZE_MS,
  })
}
