import * as SecureStore from 'expo-secure-store'

const ELIGIBLE_PREFIX = 'tides.notifyInvite.eligible.'
const SEEN_PREFIX = 'tides.notifyInvite.seen.'
const CHOICE_KEY = 'tides.notifyInvite.choice'
const MARKER = '1'

const seenThisSession = new Set<string>()

const sanitize = (userId: string): string => userId.replaceAll(/[^A-Za-z0-9._-]/g, '_')

const readMarker = async (key: string): Promise<boolean> => {
  const stored = await SecureStore.getItemAsync(key)
  return stored === MARKER
}

export const markNotifyInviteEligible = async (userId: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(`${ELIGIBLE_PREFIX}${sanitize(userId)}`, MARKER)
  } catch {
    // Without a stored marker the invitation simply never shows.
  }
}

export const readNotifyInviteState = async (
  userId: string,
): Promise<{ eligible: boolean; seen: boolean }> => {
  const id = sanitize(userId)
  const seenMarked = seenThisSession.has(id)
  try {
    const [eligible, seenStored] = await Promise.all([
      readMarker(`${ELIGIBLE_PREFIX}${id}`),
      readMarker(`${SEEN_PREFIX}${id}`),
    ])
    return { eligible, seen: seenMarked || seenStored }
  } catch {
    return { eligible: false, seen: true }
  }
}

export const markNotifyInviteSeen = async (userId: string): Promise<void> => {
  const id = sanitize(userId)
  seenThisSession.add(id)
  try {
    await SecureStore.setItemAsync(`${SEEN_PREFIX}${id}`, MARKER)
  } catch {
    // The session marker still keeps it from returning until the next launch.
  }
}

export const markNotifyChoiceMade = async (): Promise<void> => {
  try {
    await SecureStore.setItemAsync(CHOICE_KEY, MARKER)
  } catch {
    // The stored prefs still carry any enabled trigger.
  }
}

export const hasMadeNotifyChoice = async (): Promise<boolean> => {
  try {
    return await readMarker(CHOICE_KEY)
  } catch {
    return true
  }
}
