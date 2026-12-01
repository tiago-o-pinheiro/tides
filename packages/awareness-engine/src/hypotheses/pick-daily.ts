import type { Surfaced } from './select-surfaced'

export const pickDaily = (input: {
  readonly candidates: readonly Surfaced[]
  readonly previousKey: string | null
  readonly resting?: ReadonlySet<string>
}): string | null => {
  const keys = input.candidates
    .filter((candidate) => candidate.state === 'unverified')
    .map((candidate) => candidate.hypothesis.key)
    .filter((key) => !input.resting?.has(key))
  const first = keys[0]
  if (first === undefined) return null
  return keys.find((key) => key !== input.previousKey) ?? first
}
