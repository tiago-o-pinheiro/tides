const boolEnv = (key: string, fallback: boolean): boolean => {
  const raw = process.env[key]
  if (raw === undefined || raw.length === 0) return fallback
  const normalized = raw.trim().toLowerCase()
  return normalized === '1' || normalized === 'true' || normalized === 'yes'
}

export const awarenessConfig = {
  enabled: (): boolean => boolEnv('AWARENESS_ENABLED', false),
}
