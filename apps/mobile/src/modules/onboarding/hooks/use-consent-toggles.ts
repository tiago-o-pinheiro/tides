import { useCallback, useState } from 'react'


export type ConsentToggleKey = 'moonPhase' | 'newInsight' | 'dailyReminder'

export type ConsentToggleValues = Record<ConsentToggleKey, boolean>

const PRE_SELECTED: ConsentToggleValues = {
  dailyReminder: true,
  newInsight: false,
  moonPhase: false,
}

export const useConsentToggles = () => {
  const [values, setValues] = useState<ConsentToggleValues>(PRE_SELECTED)

  const setValue = useCallback((key: ConsentToggleKey, next: boolean) => {
    setValues((prev) => ({ ...prev, [key]: next }))
  }, [])

  const master = values.moonPhase || values.newInsight || values.dailyReminder

  return { values, setValue, master } as const
}
