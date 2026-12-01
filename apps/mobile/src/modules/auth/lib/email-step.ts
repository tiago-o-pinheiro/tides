export type EmailStep =
  | { name: 'signIn'; justReset?: boolean }
  | { name: 'create'; email?: string }
  | { name: 'confirm'; email: string }
  | { name: 'recover'; email?: string }
  | { name: 'recoverCode'; email: string; rejectedAt?: number }
  | { name: 'reset'; email: string; code: string }

export const INITIAL_EMAIL_STEPS: readonly EmailStep[] = [{ name: 'signIn' }]

export const pushStep = (
  steps: readonly EmailStep[],
  step: EmailStep,
): readonly EmailStep[] => [...steps, step]

export const popStep = (steps: readonly EmailStep[]): readonly EmailStep[] =>
  steps.length > 1 ? steps.slice(0, -1) : steps

export const resetTo = (steps: readonly EmailStep[]): readonly EmailStep[] =>
  steps.length > 0 ? steps : INITIAL_EMAIL_STEPS

export const navigateTo = (
  steps: readonly EmailStep[],
  step: EmailStep,
): readonly EmailStep[] => {
  const existingIndex = steps.findLastIndex((entry) => entry.name === step.name)
  if (existingIndex === -1) return pushStep(steps, step)
  return pushStep(steps.slice(0, existingIndex), step)
}
