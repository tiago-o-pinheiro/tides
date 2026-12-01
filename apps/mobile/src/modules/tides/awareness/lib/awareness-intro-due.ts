export type AwarenessIntroGate = {
  hydrated: boolean
  onboarded: boolean
  hadCheckInAtLaunch: boolean
  onboardedThisLaunch: boolean
  offerable: boolean
  introShown: boolean
  termsCurrent: boolean
  readOnly: boolean
  legalSheetVisible: boolean
  attemptedThisLaunch: boolean
}

export const isAwarenessIntroDue = (gate: AwarenessIntroGate): boolean =>
  gate.hydrated &&
  gate.onboarded &&
  gate.hadCheckInAtLaunch &&
  !gate.onboardedThisLaunch &&
  gate.offerable &&
  !gate.introShown &&
  gate.termsCurrent &&
  !gate.readOnly &&
  !gate.legalSheetVisible &&
  !gate.attemptedThisLaunch
