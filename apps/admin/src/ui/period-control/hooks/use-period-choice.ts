import { useCallback, useState } from 'react'
import { browserStorage, readChoice, writeChoice } from '../../../core/persisted-choice'

export const usePeriodChoice = <T extends string | number>(
  storageKey: string,
  allowed: readonly T[],
  fallback: T,
) => {
  const [value, setValue] = useState<T>(() =>
    readChoice(browserStorage(), storageKey, allowed, fallback),
  )

  const choose = useCallback(
    (next: T) => {
      setValue(next)
      writeChoice(browserStorage(), storageKey, next)
    },
    [storageKey],
  )

  return [value, choose] as const
}
