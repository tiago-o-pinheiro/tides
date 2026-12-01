import type { AwarenessEvent } from '../types'

export const EVENT_KIND = { sleep: 'sleep', dream: 'dream' } as const
export type EventKind = (typeof EVENT_KIND)[keyof typeof EVENT_KIND]

export type SleepEvent = AwarenessEvent & {
  readonly kind: typeof EVENT_KIND.sleep
  readonly measures: Readonly<Record<string, number>> & { readonly durationSec: number }
  readonly localDay: string
}

export type DreamEvent = AwarenessEvent & {
  readonly kind: typeof EVENT_KIND.dream
  readonly localDay: string
  readonly policy: { readonly aiEligible: false }
}

export const dreamEvent = (input: {
  readonly id: string
  readonly at: string
  readonly localDay: string
  readonly measures?: Readonly<Record<string, number>>
  readonly labels?: Readonly<Record<string, readonly string[]>>
}): DreamEvent => ({
  id: input.id,
  at: input.at,
  kind: EVENT_KIND.dream,
  measures: input.measures ?? {},
  localDay: input.localDay,
  ...(input.labels === undefined ? {} : { labels: input.labels }),
  policy: { aiEligible: false },
})

export const isAiEligible = (event: AwarenessEvent): boolean => {
  if (event.kind === EVENT_KIND.dream) return false
  return event.policy?.aiEligible !== false
}
