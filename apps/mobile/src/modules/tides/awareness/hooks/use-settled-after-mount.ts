import { useEffect, useState } from 'react'

export const useSettledAfterMount = (): boolean => {
  const [settled, setSettled] = useState(false)
  useEffect(() => setSettled(true), [])
  return settled
}
