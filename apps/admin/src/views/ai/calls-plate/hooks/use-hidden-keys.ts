import { useCallback, useState } from 'react'

export const useHiddenKeys = () => {
  const [hiddenKeys, setHiddenKeys] = useState<readonly string[]>([])
  const toggle = useCallback(
    (key: string) =>
      setHiddenKeys((keys) => (keys.includes(key) ? keys.filter((entry) => entry !== key) : [...keys, key])),
    [],
  )
  return { hiddenKeys, toggle } as const
}
