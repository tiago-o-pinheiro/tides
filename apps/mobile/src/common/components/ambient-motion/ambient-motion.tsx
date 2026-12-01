import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react'
import { delay } from '@tides/styleguide'
import { useAppActive } from './hooks/use-app-active'

const AmbientMotionContext = createContext<boolean>(true)

type AmbientMotionProviderProps = {
  covered: boolean
  children: ReactNode
}

export const AmbientMotionProvider = ({ covered, children }: AmbientMotionProviderProps) => {
  const [subtreeAwake, setSubtreeAwake] = useState(true)

  useLayoutEffect(() => {
    if (!covered) setSubtreeAwake(true)
  }, [covered])

  useEffect(() => {
    if (!covered) return
    const timer = setTimeout(() => setSubtreeAwake(false), delay.ambient)
    return () => clearTimeout(timer)
  }, [covered])

  return (
    <AmbientMotionContext.Provider value={subtreeAwake}>
      {children}
    </AmbientMotionContext.Provider>
  )
}

export const useAmbientMotion = (): boolean => {
  const subtreeAwake = useContext(AmbientMotionContext)
  const appActive = useAppActive()
  return subtreeAwake && appActive
}
