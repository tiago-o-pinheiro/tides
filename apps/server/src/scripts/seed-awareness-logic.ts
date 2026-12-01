import { createSeededRng, meetsLevel, type Observation } from '@tides/awareness-engine'
import { type ShowcaseStory } from './seed-showcase-logic'

export const RECENT_HEAVIER_DAYS = 14
export const RECENT_HEAVIER_OFFSET = 4

export const THEME_PROBABILITIES = {
  workHeavy: 0.75,
  workOther: 0.1,
  sleepRecent: 0.9,
  sleepBaseline: 0.1,
  closenessLight: 0.45,
  closenessOther: 0.08,
  background: 0.3,
} as const
export const MEMORY_THEMES_PER_ENTRY = 3
export const MEMORY_KEYWORDS_PER_ENTRY = 5

export const awarenessStory: ShowcaseStory = {
  scoreOffset: (offsetDays) => (offsetDays <= RECENT_HEAVIER_DAYS - 1 ? RECENT_HEAVIER_OFFSET : 0),
}

const BACKGROUND_THEMES = ['home', 'time-and-pace', 'pleasure', 'body', 'change'] as const

const THEME_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  work: ['deadline', 'meeting', 'inbox'],
  sleep: ['tired', 'late night', 'insomnia'],
  closeness: ['friend', 'dinner', 'phone call'],
  home: ['flat'],
  'time-and-pace': ['rush'],
  pleasure: ['music'],
  body: ['shoulders'],
  change: ['new routine'],
}

type ThreadPlan = {
  readonly label: string
  readonly feeling: string
  readonly keywords: readonly string[]
  readonly offsets: readonly number[]
}

const THREADS: readonly ThreadPlan[] = [
  {
    label: 'the move to the new flat',
    feeling: 'unsettled',
    keywords: ['boxes', 'flat'],
    offsets: [48, 41, 33, 26, 12, 5],
  },
  {
    label: "my sister's visit",
    feeling: 'looking forward',
    keywords: ['sister'],
    offsets: [20, 9, 2],
  },
]

export type AwarenessSeedEntry = {
  readonly id: string
  readonly localDayKey: string
  readonly offsetDays: number
  readonly intensity: number
}

export type PlannedMemoryFact = {
  readonly moodEntryId: string
  readonly themes: readonly string[]
  readonly keywords: readonly string[]
  readonly openThread: { readonly label: string; readonly feeling: string } | null
}

const rngFor = (purpose: string, userId: string, localDayKey: string) =>
  createSeededRng(`seed-awareness:${purpose}:${userId}:${localDayKey}`)

const drawThemes = (userId: string, entry: AwarenessSeedEntry): string[] => {
  const { localDayKey, offsetDays, intensity } = entry
  const odds = THEME_PROBABILITIES
  const recent = offsetDays <= RECENT_HEAVIER_DAYS - 1
  const roll = (purpose: string): number => rngFor(purpose, userId, localDayKey).next()
  const drawn: string[] = []
  if (roll('theme:work') < (intensity >= 4 ? odds.workHeavy : odds.workOther)) drawn.push('work')
  if (roll('theme:sleep') < (recent ? odds.sleepRecent : odds.sleepBaseline)) drawn.push('sleep')
  if (roll('theme:closeness') < (intensity <= 2 ? odds.closenessLight : odds.closenessOther)) drawn.push('closeness')
  if (roll('theme:background') < odds.background) {
    const pick = rngFor('theme:background-pick', userId, localDayKey).nextInt(BACKGROUND_THEMES.length)
    drawn.push(BACKGROUND_THEMES[pick]!)
  }
  return drawn.slice(0, MEMORY_THEMES_PER_ENTRY)
}

const keywordFor = (userId: string, localDayKey: string, theme: string): string => {
  const pool = THEME_KEYWORDS[theme]!
  return pool[rngFor(`keyword:${theme}`, userId, localDayKey).nextInt(pool.length)]!
}

const assignThreads = (entries: readonly AwarenessSeedEntry[]): Map<string, ThreadPlan> => {
  const assigned = new Map<string, ThreadPlan>()
  const byOffset = [...entries].sort((a, b) => a.offsetDays - b.offsetDays)
  for (const thread of THREADS) {
    for (const offset of thread.offsets) {
      const nearest = byOffset
        .filter((entry) => !assigned.has(entry.id))
        .reduce<AwarenessSeedEntry | null>(
          (best, entry) =>
            best === null || Math.abs(entry.offsetDays - offset) < Math.abs(best.offsetDays - offset)
              ? entry
              : best,
          null,
        )
      if (nearest !== null) assigned.set(nearest.id, thread)
    }
  }
  return assigned
}

export const planMemoryFacts = (userId: string, entries: readonly AwarenessSeedEntry[]): PlannedMemoryFact[] => {
  const threads = assignThreads(entries)
  return entries.map((entry) => {
    const themes = drawThemes(userId, entry)
    const thread = threads.get(entry.id) ?? null
    const keywords = [
      ...new Set([
        ...themes.map((theme) => keywordFor(userId, entry.localDayKey, theme)),
        ...(thread?.keywords ?? []),
      ]),
    ].slice(0, MEMORY_KEYWORDS_PER_ENTRY)
    return {
      moodEntryId: entry.id,
      themes,
      keywords,
      openThread: thread === null ? null : { label: thread.label, feeling: thread.feeling },
    }
  })
}

export type SelfCheck = {
  readonly name: string
  readonly passed: boolean
  readonly observed: string
}

const describeNearMisses = (matches: readonly string[]): string =>
  matches.length === 0 ? 'no matching observation' : matches.join('; ')

export const evaluateSelfChecks = (observations: readonly Observation[]): SelfCheck[] => {
  const shifts = observations.filter(
    (observation) => observation.type === 'shift' && observation.signal === 'mood.weight',
  )
  const moodShift = shifts.find(
    (observation) =>
      observation.type === 'shift' &&
      observation.direction === 'higher' &&
      meetsLevel(observation.confidence, 'moderate'),
  )

  const sleepShifts = observations.filter(
    (observation) =>
      observation.type === 'label-shift' && observation.signal === 'memory.theme' && observation.label === 'sleep',
  )
  const sleepMore = sleepShifts.find(
    (observation) => observation.type === 'label-shift' && observation.direction === 'more',
  )

  const workAssociations = observations.filter(
    (observation) => observation.type === 'association' && observation.test === 'label:memory.theme:work:mood.weight',
  )
  const workHigher = workAssociations.find(
    (observation) => observation.type === 'association' && observation.direction === 'higher',
  )

  const text = (found: Observation | undefined, others: readonly Observation[]): string =>
    found !== undefined
      ? found.id
      : describeNearMisses(others.map((observation) => `${observation.type} ${observation.id}`))

  return [
    {
      name: 'shift:mood.weight:higher at moderate or above',
      passed: moodShift !== undefined,
      observed: text(moodShift, shifts),
    },
    {
      name: 'label-shift:memory.theme:sleep:more',
      passed: sleepMore !== undefined,
      observed: text(sleepMore, sleepShifts),
    },
    {
      name: 'association: work against mood.weight, higher',
      passed: workHigher !== undefined,
      observed: text(workHigher, workAssociations),
    },
  ]
}

export const pickAssociationsRunDay = (
  days: readonly { readonly dayKey: string; readonly ranAssociations: boolean }[],
): string | null => {
  const lastWithAssociations = [...days].reverse().find((day) => day.ranAssociations)
  return (lastWithAssociations ?? days[days.length - 1])?.dayKey ?? null
}

export const describeSurfaced = (impression: {
  readonly sentence: { readonly template: string }
  readonly evidence: { readonly count: number }
  readonly state: string
}): string =>
  `${impression.sentence.template} (${impression.evidence.count} entries, ${impression.state})`
