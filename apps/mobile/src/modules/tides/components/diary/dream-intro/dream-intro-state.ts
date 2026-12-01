import * as SecureStore from 'expo-secure-store'

const DREAM_INTRO_KEY_PREFIX = 'tides.dream-intro.v1.'

export const dreamIntroKey = (userId: string): string => `${DREAM_INTRO_KEY_PREFIX}${userId}`

export const DREAM_INTRO_MIN_ENTRIES = 3

const claimedFor = new Set<string>()

export const claimDreamIntro = async (userId: string): Promise<boolean> => {
  if (claimedFor.has(userId)) return false
  claimedFor.add(userId)
  try {
    if ((await SecureStore.getItemAsync(dreamIntroKey(userId))) !== null) return false
    await SecureStore.setItemAsync(dreamIntroKey(userId), 'shown')
    return true
  } catch {
    return false
  }
}

export const resetDreamIntroClaims = (): void => {
  claimedFor.clear()
}
