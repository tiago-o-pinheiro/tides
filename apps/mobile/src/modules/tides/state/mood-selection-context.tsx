import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react'
import { takePendingOnboardingMood } from '../../../core/services/prefs'

type MoodSelectionContextValue = {
  mood: number | null
  setMood: (next: number) => void
  clearMood: () => void
  moodRef: MutableRefObject<number | null>
}

const MoodSelectionContext = createContext<MoodSelectionContextValue | null>(
  null,
)

type MoodSelectionProviderProps = {
  children: ReactNode
}

export const MoodSelectionProvider = ({
  children,
}: MoodSelectionProviderProps) => {
  const [mood, setMoodState] = useState<number | null>(() =>
    takePendingOnboardingMood(),
  )
  const moodRef = useRef<number | null>(mood)

  const value = useMemo<MoodSelectionContextValue>(
    () => ({
      mood,
      setMood: (next) => {
        moodRef.current = next
        setMoodState(next)
      },
      clearMood: () => {
        moodRef.current = null
        setMoodState(null)
      },
      moodRef,
    }),
    [mood],
  )

  return (
    <MoodSelectionContext.Provider value={value}>
      {children}
    </MoodSelectionContext.Provider>
  )
}

export const useMoodSelection = (): MoodSelectionContextValue => {
  const ctx = useContext(MoodSelectionContext)
  if (!ctx) {
    throw new Error(
      'useMoodSelection must be used inside <MoodSelectionProvider>',
    )
  }
  return ctx
}
