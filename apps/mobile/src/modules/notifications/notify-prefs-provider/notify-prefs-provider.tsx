import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useNotifyPrefs, type UseNotifyPrefsResult } from '../use-notify-prefs'


const NotifyPrefsContext = createContext<UseNotifyPrefsResult | null>(null)

type NotifyPrefsProviderProps = {
  children: ReactNode
}

export const NotifyPrefsProvider = ({ children }: NotifyPrefsProviderProps) => {
  const { prefs, loaded, permissionGranted, permission, requestPermission, update } =
    useNotifyPrefs()
  const value = useMemo(
    () => ({ prefs, loaded, permissionGranted, permission, requestPermission, update }),
    [prefs, loaded, permissionGranted, permission, requestPermission, update],
  )
  return (
    <NotifyPrefsContext.Provider value={value}>
      {children}
    </NotifyPrefsContext.Provider>
  )
}

export const useNotifyPrefsContext = (): UseNotifyPrefsResult => {
  const ctx = useContext(NotifyPrefsContext)
  if (!ctx) {
    throw new Error('useNotifyPrefsContext must be used within a NotifyPrefsProvider')
  }
  return ctx
}
