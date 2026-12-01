import { useCallback, useState } from 'react'

export const useRestoring = () => {
  const [keys, setKeys] = useState<readonly string[]>([])

  const begin = useCallback((key: string) => {
    setKeys((previous) => (previous.includes(key) ? previous : [...previous, key]))
  }, [])

  const end = useCallback((key: string) => {
    setKeys((previous) => previous.filter((held) => held !== key))
  }, [])

  return { keys, begin, end } as const
}
