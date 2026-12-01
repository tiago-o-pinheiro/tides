import { TRIAL_DAYS, tidesPlusConfig } from './config'

export const signUpTrialEndsAt = (now: Date = new Date()): Date | null =>
  tidesPlusConfig.freeWhileSmall()
    ? null
    : new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000)
