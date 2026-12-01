import {
  analyze,
  detectLabelAssociations,
  detectLabelShift,
  type AwarenessEvent,
  type HypothesisKind,
  type Observation,
} from '@tides/awareness-engine'
import {
  MEMORY_THEME_LABELS,
  MOOD_WEIGHT_SIGNAL,
  MOOD_WORD_LABELS,
} from './adapters/awareness-signals'

export type ObservedFamily = HypothesisKind

export type TimedFamily = <T>(family: ObservedFamily, run: () => T) => T

const untimed: TimedFamily = (_family, run) => run()

export const observeAwareness = (input: {
  readonly events: readonly AwarenessEvent[]
  readonly asOf: string
  readonly seed: string
  readonly includeAssociations: boolean
  readonly timed?: TimedFamily
}): { observations: Observation[]; evaluatedKinds: HypothesisKind[] } => {
  const { events, asOf, seed, includeAssociations } = input
  const timed = input.timed ?? untimed
  const observations: Observation[] = []

  observations.push(
    ...timed('shift', () => analyze({ events, signals: [MOOD_WEIGHT_SIGNAL], asOf }).observations),
  )
  observations.push(
    ...timed('label-shift', () => [
      ...detectLabelShift({ events, signal: MEMORY_THEME_LABELS, asOf }),
      ...detectLabelShift({ events, signal: MOOD_WORD_LABELS, asOf }),
    ]),
  )
  if (includeAssociations) {
    observations.push(
      ...timed('association', () =>
        detectLabelAssociations({
          events,
          labelSignal: MEMORY_THEME_LABELS,
          measureSignal: MOOD_WEIGHT_SIGNAL,
          asOf,
          seed,
        }),
      ),
    )
  }

  const evaluatedKinds: HypothesisKind[] = ['shift', 'label-shift']
  if (includeAssociations) evaluatedKinds.push('association')
  return { observations, evaluatedKinds }
}
