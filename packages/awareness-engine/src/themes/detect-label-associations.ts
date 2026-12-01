import { detectAssociations } from '../associations/detect-associations'
import type { AssociationRow, AssociationTest } from '../associations/types'
import { selectSignalPoints } from '../series/select-signal-points'
import type { AssociationObservation, AwarenessEvent, LabelSignalSpec, SignalSpec } from '../types'

const WITH = 'with'
const WITHOUT = 'without'
const REPLICATION_MIN_HALF_N = 10

export const detectLabelAssociations = (input: {
  readonly events: readonly AwarenessEvent[]
  readonly labelSignal: LabelSignalSpec
  readonly measureSignal: SignalSpec
  readonly asOf: string
  readonly seed: string
  readonly windowDays?: number
  readonly minWith?: number
  readonly floor?: number
  readonly resamples?: number
  readonly fdrQ?: number
}): AssociationObservation[] => {
  const { events, labelSignal, measureSignal, asOf, seed } = input
  const { windowDays = 180, minWith = 8, floor = 0.09, resamples = 1000, fdrQ = 0.05 } = input
  const asOfMs = Date.parse(asOf)
  if (!Number.isFinite(asOfMs)) return []

  const points = selectSignalPoints(events, measureSignal, asOfMs, windowDays)
  const candidatesById = new Map<string, AwarenessEvent[]>()
  for (const event of events) {
    if (event.kind !== labelSignal.eventKind) continue
    const bucket = candidatesById.get(event.id)
    if (bucket) bucket.push(event)
    else candidatesById.set(event.id, [event])
  }

  const rows: { row: AssociationRow; labels: ReadonlySet<string> }[] = []
  for (const point of points) {
    const source = candidatesById.get(point.id)?.find((event) => Date.parse(event.at) === point.atMs)
    const family = source?.labels?.[labelSignal.labelField]
    if (!source || family === undefined) continue
    rows.push({
      row: { key: source.localDay ?? source.at.slice(0, 10), value: WITHOUT, outcome: point.value },
      labels: new Set(family),
    })
  }

  const allLabels = new Set<string>()
  for (const { labels } of rows) for (const label of labels) allLabels.add(label)

  const tests: AssociationTest[] = []
  for (const label of [...allLabels].sort()) {
    const labelled = rows.map(({ row, labels }): AssociationRow => ({ ...row, value: labels.has(label) ? WITH : WITHOUT }))
    const withCount = labelled.filter((row) => row.value === WITH).length
    if (withCount < minWith || labelled.length - withCount < minWith) continue
    tests.push({
      id: `label:${labelSignal.key}:${label}:${measureSignal.key}`,
      testKind: 'oneway',
      rows: labelled,
      minRows: 0,
      floor,
      seasonControl: false,
      group: null,
      referenceCell: WITH,
    })
  }
  if (tests.length === 0) return []

  const uniqueKeys = [...new Set(rows.map(({ row }) => row.key))].sort()
  if (uniqueKeys.length < 2) return []

  return detectAssociations({
    tests,
    seed,
    splitKey: uniqueKeys[Math.ceil(uniqueKeys.length / 2)]!,
    gates: { cellMinN: minWith, minCells: 2, replicationMinHalfN: REPLICATION_MIN_HALF_N },
    resamples,
    fdrQ,
  })
}
