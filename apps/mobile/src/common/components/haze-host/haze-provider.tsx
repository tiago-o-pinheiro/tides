import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { HazeHost, REPLACE_GAP_MS } from './haze-host'
import type { HazeApi, HazeMessage } from './haze-host.types'
import { HazeClearanceContext } from './haze-clearance-context'
import { useClearanceRegistry } from './hooks/use-clearance-registry'

const HazeContext = createContext<HazeApi | null>(null)

const DEFAULT_THROTTLE_MS = 2000

type HazeProviderProps = {
  children: ReactNode
}

export const HazeProvider = ({ children }: HazeProviderProps) => {
  const [current, setCurrent] = useState<HazeMessage | null>(null)
  const [generation, setGeneration] = useState(0)
  const { clearance, registry } = useClearanceRegistry()

  const lastFiredRef = useRef<Map<string, number>>(new Map())

  const replaceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (replaceTimerRef.current) clearTimeout(replaceTimerRef.current)
    }
  }, [])

  const show = useCallback((msg: HazeMessage) => {
    const now = Date.now()
    if (msg.dedupeKey) {
      const last = lastFiredRef.current.get(msg.dedupeKey)
      const window = msg.throttleMs ?? DEFAULT_THROTTLE_MS
      if (last !== undefined && now - last < window) {
        return
      }
      lastFiredRef.current.set(msg.dedupeKey, now)
    }

    if (replaceTimerRef.current) {
      clearTimeout(replaceTimerRef.current)
      replaceTimerRef.current = null
    }
    if (current !== null) {
      setCurrent(null)
      replaceTimerRef.current = setTimeout(() => {
        replaceTimerRef.current = null
        setCurrent(msg)
        setGeneration((g) => g + 1)
      }, REPLACE_GAP_MS)
      return
    }
    setCurrent(msg)
    setGeneration((g) => g + 1)
  }, [current])

  const dismissAll = useCallback(() => {
    if (replaceTimerRef.current) {
      clearTimeout(replaceTimerRef.current)
      replaceTimerRef.current = null
    }
    setCurrent(null)
  }, [])

  const dedupeReset = useCallback((key: string) => {
    lastFiredRef.current.delete(key)
  }, [])

  const handleDismissed = useCallback(() => {
    setCurrent((prev) => (prev !== null ? null : prev))
  }, [])

  const api = useMemo<HazeApi>(
    () => ({ show, dismissAll, dedupeReset }),
    [show, dismissAll, dedupeReset],
  )

  return (
    <HazeContext.Provider value={api}>
      <HazeClearanceContext.Provider value={registry}>{children}</HazeClearanceContext.Provider>
      <HazeHost
        current={current}
        generation={generation}
        bottomClearance={clearance}
        onDismissed={handleDismissed}
      />
    </HazeContext.Provider>
  )
}

export const useHaze = (): HazeApi => {
  const api = useContext(HazeContext)
  if (!api) {
    throw new Error(
      'useHaze() called outside a <HazeProvider>. Mount the provider above the navigator in App.tsx.',
    )
  }
  return api
}
