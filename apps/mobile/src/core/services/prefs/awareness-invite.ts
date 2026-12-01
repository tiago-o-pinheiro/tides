import * as SecureStore from 'expo-secure-store'

const DISMISSED_PREFIX = 'tides.awarenessInvite.dismissed.'
const MARKER = '1'

const dismissedThisSession = new Set<string>()

const sanitize = (userId: string): string => userId.replaceAll(/[^A-Za-z0-9._-]/g, '_')

export const readAwarenessInviteDismissed = async (userId: string): Promise<boolean> => {
  const id = sanitize(userId)
  if (dismissedThisSession.has(id)) return true
  try {
    return (await SecureStore.getItemAsync(`${DISMISSED_PREFIX}${id}`)) === MARKER
  } catch {
    return true
  }
}

export const markAwarenessInviteDismissed = async (userId: string): Promise<void> => {
  const id = sanitize(userId)
  dismissedThisSession.add(id)
  try {
    await SecureStore.setItemAsync(`${DISMISSED_PREFIX}${id}`, MARKER)
  } catch {
    // The session marker still keeps it hidden until the next launch.
  }
}
