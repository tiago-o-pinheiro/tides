const boolEnv = (key: string, fallback: boolean): boolean => {
  const raw = process.env[key]
  if (raw === undefined || raw.length === 0) return fallback
  const normalized = raw.trim().toLowerCase()
  return normalized === '1' || normalized === 'true' || normalized === 'yes'
}

export const GLIMPSE_COOLDOWN_DAYS = 6

export const TRIAL_DAYS = 14

const freeWhileSmall = (): boolean => boolEnv('TIDES_PLUS_FREE_WHILE_SMALL', false)

export const tidesPlusConfig = {
  glimpseEnabled: (): boolean => boolEnv('TIDES_PLUS_GLIMPSE_ENABLED', true),
  paywallEnabled: (): boolean =>
    !freeWhileSmall() && boolEnv('TIDES_PLUS_PAYWALL_ENABLED', true),
  freeWhileSmall,
}
