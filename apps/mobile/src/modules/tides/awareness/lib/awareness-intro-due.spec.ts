import { describe, expect, it } from 'vitest'
import { isAwarenessIntroDue, type AwarenessIntroGate } from './awareness-intro-due'

const DUE: AwarenessIntroGate = {
  hydrated: true,
  onboarded: true,
  hadCheckInAtLaunch: true,
  onboardedThisLaunch: false,
  offerable: true,
  introShown: false,
  termsCurrent: true,
  readOnly: false,
  legalSheetVisible: false,
  attemptedThisLaunch: false,
}

describe('[isAwarenessIntroDue]', () => {
  it('Given every condition holds, should be due', () => {
    expect(isAwarenessIntroDue(DUE)).toBe(true)
  })

  it.each<[string, Partial<AwarenessIntroGate>]>([
    ['the shell has not hydrated', { hydrated: false }],
    ['the account is not onboarded', { onboarded: false }],
    ['the account had no check-in at launch', { hadCheckInAtLaunch: false }],
    ['onboarding finished this launch, its first entry saved inside the wizard', { onboardedThisLaunch: true }],
    ['the account is not offerable', { offerable: false }],
    ['the intro was already shown', { introShown: true }],
    ['the current Terms are not accepted (pending, or after Not now)', { termsCurrent: false }],
    ['Today is read-only', { readOnly: true }],
    ['the legal sheet is open', { legalSheetVisible: true }],
    ['the launch already attempted it', { attemptedThisLaunch: true }],
  ])('Given %s, should not be due', (_condition, override) => {
    expect(isAwarenessIntroDue({ ...DUE, ...override })).toBe(false)
  })

  it('Given the Terms were declined this launch, should never be due even with everything else true', () => {
    expect(isAwarenessIntroDue({ ...DUE, termsCurrent: false, readOnly: true })).toBe(false)
  })

  it('Given the legal sheet closed with Accept this launch, should be due again', () => {
    expect(isAwarenessIntroDue({ ...DUE, legalSheetVisible: false, termsCurrent: true })).toBe(true)
  })
})
