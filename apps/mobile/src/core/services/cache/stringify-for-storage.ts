const MEMORY_ONLY_KEYS: ReadonlySet<string> = new Set(['captureLocalHour'])

export const stringifyForStorage = (value: unknown): string =>
  JSON.stringify(value, (key, nested: unknown) => (MEMORY_ONLY_KEYS.has(key) ? undefined : nested))
