import type { Models } from '@tides/models'

export type RunningWith =
  | { kind: 'on' }
  | { kind: 'off' }
  | { kind: 'text'; text: string }
  | { kind: 'unset' }

export const runningWith = (effective: Models.AdminFlag['effective']): RunningWith => {
  if (effective === true) return { kind: 'on' }
  if (effective === false) return { kind: 'off' }
  if (effective === null || effective.trim() === '') return { kind: 'unset' }
  return { kind: 'text', text: effective }
}

const derivedText = (flag: Models.AdminFlag): string => {
  if (flag.sourceNote === undefined) return 'Derived from other settings'
  if (flag.type === 'boolean') return `Forced ${flag.effective === true ? 'on' : 'off'} by ${flag.sourceNote}`
  return `Inherited from ${flag.sourceNote}`
}

export const sourceText = (flag: Models.AdminFlag): string => {
  switch (flag.source) {
    case 'env':
      return 'Env'
    case 'default':
      return 'Code default'
    case 'constant':
      return 'Code constant'
    case 'derived':
      return derivedText(flag)
  }
}
