import * as SecureStore from 'expo-secure-store'

const KEY_PREFIX = 'tides.iosAiPermission.'
const choiceThisSession = new Map<string, boolean>()
const listeners = new Set<(userId: string, allowed: boolean) => void>()

const keyFor = (userId: string): string =>
  `${KEY_PREFIX}${userId.replaceAll(/[^A-Za-z0-9._-]/g, '_')}`

/** The account's server preference is written before this local acknowledgement. */
export const readIosAiPermissionChoice = async (userId: string): Promise<boolean | null> => {
  const sessionChoice = choiceThisSession.get(userId)
  if (sessionChoice !== undefined) return sessionChoice
  try {
    const stored = await SecureStore.getItemAsync(keyFor(userId))
    return stored === 'allowed' ? true : stored === 'declined' ? false : null
  } catch {
    // A failed read must bring the disclosure back, not open the journal.
    return null
  }
}

export const markIosAiPermissionChoice = async (userId: string, allowed: boolean): Promise<void> => {
  choiceThisSession.set(userId, allowed)
  for (const listener of listeners) listener(userId, allowed)
  try {
    await SecureStore.setItemAsync(keyFor(userId), allowed ? 'allowed' : 'declined')
  } catch {
    // The choice was still made this session and saved on the server. A later
    // launch will ask again if the device could not keep the local marker.
  }
}

export const subscribeIosAiPermissionChoice = (
  listener: (userId: string, allowed: boolean) => void,
): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
