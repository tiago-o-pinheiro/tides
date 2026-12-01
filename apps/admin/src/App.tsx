import { useSyncExternalStore } from 'react'
import { tokenStore } from './core/token-store'
import { useSessionExpired } from './core/use-session-expired'
import { AppShell } from './screens/app-shell'
import { Login } from './screens/login'

export const App = () => {
  const token = useSyncExternalStore(tokenStore.subscribe, tokenStore.get)
  const isAuthed = token !== null
  const sessionExpired = useSessionExpired(isAuthed)

  if (isAuthed) return <AppShell />

  return <Login sessionExpired={sessionExpired} />
}
