import {
  dayKeyToEpochDay,
  deriveHypotheses,
  detectThemes,
  epochDayToDayKey,
  type AwarenessEvent,
  type Hypothesis,
  type Observation,
  type Theme,
} from '@tides/awareness-engine'
import { MEMORY_THEME_LABELS, MOOD_WORD_LABELS } from '../modules/awareness/adapters/awareness-signals'
import { observeAwareness } from '../modules/awareness/observe-awareness'

export const REPLAY_WINDOW_DAYS = 60
export const ASSOCIATION_EVERY_N_DAYS = 7

export const DETECTOR_FAMILIES = ['shift', 'label-shift', 'association', 'derive'] as const
export type DetectorFamily = (typeof DETECTOR_FAMILIES)[number]
export type FamilyTiming = Record<DetectorFamily, number>

export type DayTransitions = {
  readonly created: readonly Hypothesis[]
  readonly contradicted: readonly Hypothesis[]
  readonly expired: readonly Hypothesis[]
}

export type ReplayDay = {
  readonly dayKey: string
  readonly asOf: string
  readonly ranAssociations: boolean
  readonly observations: readonly Observation[]
  readonly hypotheses: readonly Hypothesis[]
  readonly transitions: DayTransitions
  readonly timing: FamilyTiming
}

export type ReplayResult = {
  readonly days: readonly ReplayDay[]
  readonly totalTiming: FamilyTiming
}

const emptyTiming = (): FamilyTiming => ({ shift: 0, 'label-shift': 0, association: 0, derive: 0 })

const dayKeyOf = (event: AwarenessEvent): string => event.localDay ?? event.at.slice(0, 10)

const latestEventByDay = (events: readonly AwarenessEvent[]): Map<string, AwarenessEvent> => {
  const latest = new Map<string, AwarenessEvent>()
  for (const event of events) {
    const dayKey = dayKeyOf(event)
    const held = latest.get(dayKey)
    if (held === undefined || Date.parse(event.at) > Date.parse(held.at)) latest.set(dayKey, event)
  }
  return latest
}

export const diffHypotheses = (
  before: readonly Hypothesis[],
  after: readonly Hypothesis[],
): DayTransitions => {
  const beforeById = new Map(before.map((hypothesis) => [hypothesis.id, hypothesis]))
  const created: Hypothesis[] = []
  const contradicted: Hypothesis[] = []
  const expired: Hypothesis[] = []
  for (const hypothesis of after) {
    const prior = beforeById.get(hypothesis.id)
    if (prior === undefined) {
      created.push(hypothesis)
      continue
    }
    if (prior.expiredAt !== null || hypothesis.expiredAt === null) continue
    if (hypothesis.contradictions > prior.contradictions) contradicted.push(hypothesis)
    else expired.push(hypothesis)
  }
  return { created, contradicted, expired }
}

const timed = <T,>(clock: () => number, timing: FamilyTiming, family: DetectorFamily, run: () => T): T => {
  const started = clock()
  const result = run()
  timing[family] += clock() - started
  return result
}

export const replayAwareness = (input: {
  readonly events: readonly AwarenessEvent[]
  readonly userId: string
  readonly clock?: () => number
}): ReplayResult => {
  const { events, userId } = input
  const clock = input.clock ?? (() => performance.now())
  const latestByDay = latestEventByDay(events)
  const entryDays = [...latestByDay.keys()].sort()
  const lastDay = entryDays[entryDays.length - 1]
  if (lastDay === undefined) return { days: [], totalTiming: emptyTiming() }

  const firstReplayDay = epochDayToDayKey(dayKeyToEpochDay(lastDay) - (REPLAY_WINDOW_DAYS - 1))
  const replayDays = entryDays.filter((dayKey) => dayKey >= firstReplayDay)
  const totalTiming = emptyTiming()
  const days: ReplayDay[] = []
  let previous: readonly Hypothesis[] = []

  replayDays.forEach((dayKey, index) => {
    const asOf = latestByDay.get(dayKey)!.at
    const isLast = index === replayDays.length - 1
    const ranAssociations = (index + 1) % ASSOCIATION_EVERY_N_DAYS === 0 || isLast
    const timing = emptyTiming()
    const { observations, evaluatedKinds } = observeAwareness({
      events,
      asOf,
      seed: `awareness-report:${userId}`,
      includeAssociations: ranAssociations,
      timed: (family, run) => timed(clock, timing, family, run),
    })

    const { hypotheses } = timed(clock, timing, 'derive', () =>
      deriveHypotheses({
        observations,
        previous,
        claims: [],
        asOf,
        asOfDay: dayKey,
        activeDays: entryDays.filter((entryDay) => entryDay <= dayKey),
        evaluatedKinds,
      }),
    )

    for (const family of DETECTOR_FAMILIES) totalTiming[family] += timing[family]
    days.push({
      dayKey,
      asOf,
      ranAssociations,
      observations,
      hypotheses,
      transitions: diffHypotheses(previous, hypotheses),
      timing,
    })
    previous = hypotheses
  })

  return { days, totalTiming }
}

export const describeThemes = (events: readonly AwarenessEvent[], asOf: string): Theme[] => [
  ...detectThemes({ events, signal: MEMORY_THEME_LABELS, asOf }),
  ...detectThemes({ events, signal: MOOD_WORD_LABELS, asOf }),
]

const fixed = (value: number): string => value.toFixed(2)
const millis = (value: number): string => value.toFixed(1)
const cell = (text: string): string => text.replace(/\|/g, '\\|')

const paramsText = (params: Readonly<Record<string, string>>): string =>
  Object.entries(params)
    .map(([name, value]) => `${name}=${value}`)
    .join(', ')

export const describeObservation = (observation: Observation): string => {
  if (observation.type === 'association') {
    const { confidence } = observation
    return `association ${observation.test} ${observation.direction}${observation.detail === null ? '' : ` (${observation.detail})`} — ${confidence.effectKind}=${fixed(confidence.effect)}, p=${confidence.p.toFixed(4)}, q=${confidence.q.toFixed(4)}, n=${confidence.n}`
  }
  const subject =
    observation.type === 'shift'
      ? `shift ${observation.signal} ${observation.direction}`
      : `label-shift ${observation.signal} "${observation.label}" ${observation.direction}`
  const { confidence } = observation
  return `${subject} — ${confidence.level} (strength ${fixed(confidence.strength)})`
}

const hypothesesTable = (hypotheses: readonly Hypothesis[]): string[] => {
  if (hypotheses.length === 0) return ['_none_']
  return [
    '| key | statement | params | status | level | probability | support | validFrom | lastSeenAt | evidence |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...hypotheses.map(
      (hypothesis) =>
        `| ${cell(hypothesis.key)} | ${hypothesis.statementKey} | ${cell(paramsText(hypothesis.params))} | ${hypothesis.status}${hypothesis.expiredAt === null ? '' : ' (closed)'} | ${hypothesis.confidence.level} | ${fixed(hypothesis.confidence.probability)} | ${fixed(hypothesis.support)} | ${hypothesis.validFrom} | ${hypothesis.lastSeenAt} | ${hypothesis.evidence.length} |`,
    ),
  ]
}

const idsOf = (hypotheses: readonly Hypothesis[]): string =>
  hypotheses.length === 0 ? '—' : hypotheses.map((hypothesis) => cell(hypothesis.key)).join('; ')

const timelineTable = (days: readonly ReplayDay[]): string[] => {
  const changed = days.filter(
    (day) =>
      day.transitions.created.length + day.transitions.contradicted.length + day.transitions.expired.length > 0,
  )
  if (changed.length === 0) return ['_no record changed state across the replay_']
  return [
    '| day | created | contradicted | expired |',
    '|---|---|---|---|',
    ...changed.map(
      (day) =>
        `| ${day.dayKey} | ${idsOf(day.transitions.created)} | ${idsOf(day.transitions.contradicted)} | ${idsOf(day.transitions.expired)} |`,
    ),
  ]
}

const timingTable = (total: FamilyTiming, last: FamilyTiming | null): string[] => [
  '| family | replay total (ms) | last day (ms) |',
  '|---|---|---|',
  ...DETECTOR_FAMILIES.map(
    (family) => `| ${family} | ${millis(total[family])} | ${last === null ? '—' : millis(last[family])} |`,
  ),
]

export const renderAwarenessReport = (input: {
  readonly email: string
  readonly generatedAt: string
  readonly entryCount: number
  readonly replay: ReplayResult
  readonly themes: readonly Theme[]
}): string => {
  const { email, generatedAt, entryCount, replay, themes } = input
  const lastDay = replay.days[replay.days.length - 1]
  const final = lastDay?.hypotheses ?? []
  const lines: string[] = [
    `# Awareness Engine replay — ${email}`,
    '',
    `Generated ${generatedAt}. ${entryCount} check-ins loaded, ${replay.days.length} replay days (last ${REPLAY_WINDOW_DAYS} days, oldest first), association family on every ${ASSOCIATION_EVERY_N_DAYS}th replay day and the last. No claims applied.`,
    '',
    '## Final hypotheses',
    '',
    ...hypothesesTable(final),
    '',
    '## Timeline',
    '',
    ...timelineTable(replay.days),
    '',
    '## Latest-day observations',
    '',
  ]
  if (lastDay === undefined || lastDay.observations.length === 0) lines.push('_none_')
  else for (const observation of lastDay.observations) lines.push(`- ${describeObservation(observation)}`)
  lines.push('', '### Descriptive themes (not hypotheses)', '')
  if (themes.length === 0) lines.push('_none_')
  else {
    for (const theme of themes) {
      lines.push(
        `- ${theme.signal} "${theme.label}" — ${theme.count} check-ins, share ${fixed(theme.share)}, ${theme.recentCount} in the last 14 days`,
      )
    }
  }
  lines.push('', '## Timing', '', ...timingTable(replay.totalTiming, lastDay?.timing ?? null), '')
  return lines.join('\n')
}
