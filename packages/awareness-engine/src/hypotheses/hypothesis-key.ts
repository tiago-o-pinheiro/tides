import type { Observation } from '../types'
import type { HypothesisKind } from './types'

export const hypothesisKindOf = (observation: Observation): HypothesisKind => observation.type

export const hypothesisSubjectOf = (observation: Observation): string => {
  switch (observation.type) {
    case 'shift':
      return `shift:${observation.signal}`
    case 'label-shift':
      return `label-shift:${observation.signal}:${observation.label}`
    case 'association':
      return `association:${observation.test}`
  }
}

export const hypothesisKeyOf = (observation: Observation): string => {
  const base = `${hypothesisSubjectOf(observation)}:${observation.direction}`
  if (observation.type === 'association' && observation.detail !== null) return `${base}:${observation.detail}`
  return base
}
