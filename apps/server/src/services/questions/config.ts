const boolEnv = (key: string, fallback: boolean): boolean => {
  const raw = process.env[key]
  if (raw === undefined || raw.length === 0) return fallback
  const normalized = raw.trim().toLowerCase()
  return normalized === '1' || normalized === 'true' || normalized === 'yes'
}

// The fallback is also what an unset, blank or unparseable value returns, so the
// only way into the lit state is a deliberate, well-formed `true`. L1 can end
// this feature outright, which makes dark the value a mistake has to land on.
export const questionsConfig = {
  enabled: (): boolean => boolEnv('QUESTIONS_ENABLED', false),
}
