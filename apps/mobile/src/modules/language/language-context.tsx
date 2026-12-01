
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { authStore, useAuth } from '../../core/services/auth'
import { setPersistedCacheLocale } from '../../core/services/cache'
import { patchMeOptimistic } from '../../core/services/outbox'
import { setActiveLanguage } from './active-language'
import { getPersistedLanguage, setPersistedLanguage } from './language-storage'
import { pickLocale } from './pick-locale'

type LanguageContextValue = {
  language: SupportedLocale
  setLanguage: (next: SupportedLocale) => Promise<boolean>
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

type LanguageProviderProps = {
  children: ReactNode
  initialLanguage?: SupportedLocale
}

export const LanguageProvider = ({
  children,
  initialLanguage,
}: LanguageProviderProps) => {
  const [language, setLanguageState] = useState<SupportedLocale>(() => {
    const initial = initialLanguage ?? pickLocale()
    setPersistedCacheLocale(initial)
    setActiveLanguage(initial)
    return initial
  })

  useEffect(() => {
    setPersistedCacheLocale(language)
    setActiveLanguage(language)
  }, [language])

  const pendingLanguageRef = useRef<SupportedLocale | null>(null)

  useEffect(() => {
    void (async () => {
      const persisted = await getPersistedLanguage()
      if (!persisted) return
      pendingLanguageRef.current = persisted
      setLanguageState((prev) => (prev === persisted ? prev : persisted))
    })()
  }, [])

  const auth = useAuth()
  useEffect(() => {
    if (auth.status !== 'authed' || !auth.user) return
    const stored = normalizeLocale(auth.user.language)
    if (pendingLanguageRef.current !== null) {
      if (pendingLanguageRef.current !== stored) return
      pendingLanguageRef.current = null
    }
    setLanguageState((prev) => (prev === stored ? prev : stored))
    void setPersistedLanguage(stored)
  }, [auth.status, auth.user])

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage: async (next) => {
        const previous = language
        setLanguageState(next)
        void setPersistedLanguage(next)
        if (authStore.getState().status !== 'authed') return true
        pendingLanguageRef.current = next
        const outcome = await patchMeOptimistic({ language: next })
        if (pendingLanguageRef.current === next) pendingLanguageRef.current = null
        if (outcome.status === 'failed') {
          setLanguageState(previous)
          void setPersistedLanguage(previous)
        }
        return outcome.status !== 'failed'
      },
    }),
    [language],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguageContext = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error(
      'useLanguageContext must be used inside <LanguageProvider>',
    )
  }
  return ctx
}
