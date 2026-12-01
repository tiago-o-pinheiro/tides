import type { AwarenessEvent, EvidenceRef, LabelSignalSpec, Theme } from '../types'
import { selectLabelledEvents } from './eligible-label-events'

export const detectThemes = (input: {
  readonly events: readonly AwarenessEvent[]
  readonly signal: LabelSignalSpec
  readonly asOf: string
  readonly windowDays?: number
  readonly minCount?: number
  readonly minShare?: number
  readonly recentDays?: number
}): Theme[] => {
  const { events, signal, asOf, windowDays = 180, minCount = 3, minShare = 0.15, recentDays = 14 } = input
  const asOfMs = Date.parse(asOf)
  if (!Number.isFinite(asOfMs)) return []

  const eligible = selectLabelledEvents(events, signal, asOfMs, windowDays)
  if (eligible.length === 0) return []

  const byLabel = new Map<string, typeof eligible[number][]>()
  for (const event of eligible) {
    for (const label of event.labels) {
      const carriers = byLabel.get(label)
      if (carriers) carriers.push(event)
      else byLabel.set(label, [event])
    }
  }

  const themes: Theme[] = []
  for (const [label, carriers] of byLabel) {
    const count = carriers.length
    const share = count / eligible.length
    if (!(count >= minCount && share >= minShare)) continue
    themes.push({
      id: `theme:${signal.key}:${label}`,
      type: 'theme',
      signal: signal.key,
      label,
      count,
      share,
      recentCount: carriers.filter((event) => event.ageDays < recentDays).length,
      firstSeenAt: carriers[0]!.at,
      lastSeenAt: carriers[carriers.length - 1]!.at,
      evidence: carriers.map((event): EvidenceRef => ({ kind: 'event', id: event.id, role: 'sample' })),
    })
  }
  return themes.sort((a, b) => b.count - a.count || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0))
}
