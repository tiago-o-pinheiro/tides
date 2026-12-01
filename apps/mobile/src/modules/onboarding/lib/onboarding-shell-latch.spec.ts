import { describe, expect, it } from 'vitest'
import { wasOnboardingShellHeldThisLaunch } from './onboarding-shell-latch'

describe('[onboarding-shell-latch]', () => {
  it('Given no wizard exists, should never report onboarding this launch', () => {
    expect(wasOnboardingShellHeldThisLaunch()).toBe(false)
  })
})
