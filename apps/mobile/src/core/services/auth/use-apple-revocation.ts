import { useEffect } from 'react'
import { watchAppleRevocation } from './apple-revocation'

export const useAppleRevocation = (): void => {
  useEffect(() => watchAppleRevocation(), [])
}
