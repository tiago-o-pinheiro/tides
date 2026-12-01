import { useRef } from 'react'

export const useLastDefined = <T>(value: T | undefined): T | undefined => {
  const last = useRef(value)
  if (value !== undefined) last.current = value
  return last.current
}
