type ChoiceStorage = Pick<Storage, 'getItem' | 'setItem'>

export const browserStorage = (): ChoiceStorage | null => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const readChoice = <T extends string | number>(
  storage: ChoiceStorage | null,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T => {
  try {
    const stored = storage?.getItem(key)
    if (stored === null || stored === undefined) return fallback
    return allowed.find((value) => String(value) === stored) ?? fallback
  } catch {
    return fallback
  }
}

export const writeChoice = (
  storage: ChoiceStorage | null,
  key: string,
  value: string | number,
): void => {
  try {
    storage?.setItem(key, String(value))
  } catch {
    return
  }
}
