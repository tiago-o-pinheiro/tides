import { clearQueryStore } from '@tides/react-kit'
import { Models } from '@tides/models'
import { clearTodayEntryCache } from '../../../modules/tides/hooks/use-today-entry-cache'
import { clearPendingEmailConfirmation } from '../prefs/pending-email-confirmation'
import { authStore } from './auth-store'
import { setTokens } from './token-storage'
import { writeUserCache } from './user-cache'

export const adoptSession = async (
  session: Models.AuthSession,
): Promise<Models.AuthSession> => {
  authStore.invalidateSession()
  await setTokens({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  })
  clearQueryStore()
  clearTodayEntryCache()
  await clearPendingEmailConfirmation()
  authStore.setAuthed(session.user)
  authStore.setProfileFresh(true)
  writeUserCache(session.user)
  return session
}
