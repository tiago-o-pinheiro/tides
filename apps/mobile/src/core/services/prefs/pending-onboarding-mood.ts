let pendingOnboardingMood: number | null = null

export const setPendingOnboardingMood = (index: number): void => {
  pendingOnboardingMood = index
}

export const takePendingOnboardingMood = (): number | null => {
  const value = pendingOnboardingMood
  pendingOnboardingMood = null
  return value
}

export const clearPendingOnboardingMood = (): void => {
  pendingOnboardingMood = null
}
