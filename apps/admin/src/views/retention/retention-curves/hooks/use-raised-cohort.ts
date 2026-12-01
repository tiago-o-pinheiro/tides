import { useCallback, useState } from 'react'

export const useRaisedCohort = () => {
  const [raised, setRaised] = useState<string | null>(null)
  const lower = useCallback(() => setRaised(null), [])
  return { raised, raise: setRaised, lower } as const
}
