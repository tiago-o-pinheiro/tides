import { authStore, writeUserCache } from '../../../core/services/auth'

export const markOnboardedLocally = (): void => {
  const { user } = authStore.getState()
  if (!user || user.onboardedAt !== null) return
  const marked = { ...user, onboardedAt: new Date().toISOString() }
  authStore.setAuthed(marked)
  writeUserCache(marked)
}
