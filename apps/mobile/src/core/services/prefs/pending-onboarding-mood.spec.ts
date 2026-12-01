import { describe, expect, it } from 'vitest'
import {
  clearPendingOnboardingMood,
  setPendingOnboardingMood,
  takePendingOnboardingMood,
} from './pending-onboarding-mood'

describe('[pending-onboarding-mood]', () => {
  it('Given no mood was ever set, should hand back null', () => {
    expect(takePendingOnboardingMood()).toBeNull()
  })

  it('Given a mood was set, should hand it back exactly once', () => {
    setPendingOnboardingMood(3)

    expect(takePendingOnboardingMood()).toBe(3)
    expect(takePendingOnboardingMood()).toBeNull()
  })

  it('Given a mood of index 0, should still hand it back rather than treating it as unset', () => {
    setPendingOnboardingMood(0)

    expect(takePendingOnboardingMood()).toBe(0)
  })

  it('Given a mood was set and then cleared, should hand back null instead of the abandoned mood', () => {
    setPendingOnboardingMood(2)

    clearPendingOnboardingMood()

    expect(takePendingOnboardingMood()).toBeNull()
  })

  it('Given no mood was ever set, clearing should be a harmless no-op', () => {
    clearPendingOnboardingMood()

    expect(takePendingOnboardingMood()).toBeNull()
  })
})
