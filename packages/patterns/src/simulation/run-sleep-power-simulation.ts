import type { PatternDay } from '../types'
import type { PatternTuning } from '../tuning'
import { assessWindow } from '../gates'
import { effectFloor } from '../floors'
import { SHIPPING_TUNING } from './gate-sets'
import {
  createSeededRng,
  dayKeyToEpochDay,
  detectAssociations,
  epochDayToDayKey,
  gaussian,
  spearman,
  wilsonInterval,
  type AssociationRow,
  type AssociationTest,
  type SeededRng,
} from '@tides/awareness-engine'

const MOOD_AUTOCORRELATION = 0.35
const INTENSITY_CUTS = [-1.4051, -0.5828, 0.4125, 1.2816] as const

const WEEKDAY_SLEEP_MINUTES = 420
const WEEKEND_EXTRA_MINUTES = 60
const WEEKEND_MORNING_SHARE = 2 / 7
const NIGHT_NOISE_SD_MINUTES = 50
const SLEEP_MEAN_MINUTES = WEEKDAY_SLEEP_MINUTES + WEEKEND_EXTRA_MINUTES * WEEKEND_MORNING_SHARE
const SLEEP_SD_MINUTES = Math.sqrt(
  NIGHT_NOISE_SD_MINUTES ** 2 +
    WEEKEND_EXTRA_MINUTES ** 2 * WEEKEND_MORNING_SHARE * (1 - WEEKEND_MORNING_SHARE),
)

const FIRST_DAY_KEY = '2026-03-02'
const FDR_Q = 0.05
const SHIPPED_RESAMPLES = 1000
const CORE_FAMILY_SIZE = 11
const CALIBRATION_LENGTH = 100_000
const CALIBRATION_STEPS = 16

export const DEFAULT_COVERAGES = [1, 0.7, 0.5] as const
export const DEFAULT_TARGETS = [0, 0.15, 0.25, 0.35] as const
export const DEFAULT_HISTORY_DAYS = [60, 90, 180] as const
export const DEFAULT_FLOORS = [0.4, 0.3] as const

export interface SleepPowerConfig {
  coverages: readonly number[]
  targets: readonly number[]
  historyDays: readonly number[]
  floors: readonly number[]
  seeds: number
  resamples: number
  familySize: number
}

export interface SleepPowerCell {
  coverage: number
  target: number
  days: number
  floor: number
  surfaced: number
  runs: number
  rate: number
  low: number
  high: number
}

export interface SleepSeries {
  minutes: number[]
  standardized: number[]
  latentMood: number[]
}

export const toIntensity = (latent: number): number => {
  let slot = 1
  for (const cut of INTENSITY_CUTS) if (latent > cut) slot += 1
  return slot
}

const isWeekendMorning = (epochDay: number): boolean => {
  const weekday = (((epochDay + 4) % 7) + 7) % 7
  return weekday === 6 || weekday === 0
}

export const buildSleepSeries = (
  length: number,
  firstEpochDay: number,
  sleepRng: SeededRng,
  moodRng: SeededRng,
): SleepSeries => {
  const innovationScale = Math.sqrt(1 - MOOD_AUTOCORRELATION * MOOD_AUTOCORRELATION)
  let latent = gaussian(moodRng)
  const minutes: number[] = []
  const standardized: number[] = []
  const latentMood: number[] = []
  for (let i = 0; i < length; i += 1) {
    latent = MOOD_AUTOCORRELATION * latent + innovationScale * gaussian(moodRng)
    latentMood.push(latent)
    const weekendExtra = isWeekendMorning(firstEpochDay + i) ? WEEKEND_EXTRA_MINUTES : 0
    const night = WEEKDAY_SLEEP_MINUTES + weekendExtra + NIGHT_NOISE_SD_MINUTES * gaussian(sleepRng)
    minutes.push(night)
    standardized.push((night - SLEEP_MEAN_MINUTES) / SLEEP_SD_MINUTES)
  }
  return { minutes, standardized, latentMood }
}

export const moodFromSleep = (series: SleepSeries, sleepWeight: number): number[] => {
  const moodWeight = Math.sqrt(1 - sleepWeight * sleepWeight)
  return series.latentMood.map((latent, i) =>
    toIntensity(moodWeight * latent + sleepWeight * series.standardized[i]!),
  )
}

export const calibrateSleepWeight = (targetRho: number): number => {
  if (targetRho === 0) return 0
  const series = buildSleepSeries(
    CALIBRATION_LENGTH,
    dayKeyToEpochDay(FIRST_DAY_KEY),
    createSeededRng('sleep-power:calibration:sleep'),
    createSeededRng('sleep-power:calibration:mood'),
  )
  let low = 0
  let high = 0.99
  for (let step = 0; step < CALIBRATION_STEPS; step += 1) {
    const mid = (low + high) / 2
    const realised = spearman(series.standardized, moodFromSleep(series, mid)) ?? 0
    if (realised < targetRho) low = mid
    else high = mid
  }
  return (low + high) / 2
}

export const realisedSpearman = (sleepWeight: number, length: number, seedKey: string): number => {
  const series = buildSleepSeries(
    length,
    dayKeyToEpochDay(FIRST_DAY_KEY),
    createSeededRng(`${seedKey}:sleep`),
    createSeededRng(`${seedKey}:mood`),
  )
  return spearman(series.standardized, moodFromSleep(series, sleepWeight)) ?? 0
}

const tuningWithFloor = (floor: number): PatternTuning => ({
  gates: SHIPPING_TUNING.gates,
  floors: { ...SHIPPING_TUNING.floors, rho: floor },
})

interface TrialInput {
  dayKeys: string[]
  mood: number[]
  sleepMinutes: number[]
  nightPresent: boolean[]
  fillerSeries: number[][]
  seed: string
}

const SLEEP_TEST_ID = 'pattern-sleep'

const buildPatternDays = (dayKeys: string[], mood: number[]): PatternDay[] =>
  dayKeys.map((localDayKey, i) => ({
    localDayKey,
    intensity: mood[i]!,
    moodSlot: null,
    weather: null,
    moonPhaseAngle: null,
    moonIlluminationPct: null,
    moonSign: null,
    natalMoonContact: null,
  }))

const toRows = (days: PatternDay[], values: (number | null)[]): AssociationRow[] => {
  const rows: AssociationRow[] = []
  days.forEach((day, i) => {
    const value = values[i]
    if (value === null || value === undefined) return
    rows.push({ key: day.localDayKey, value, outcome: day.intensity })
  })
  return rows
}

export const sleepSurfaces = (trial: TrialInput, floor: number, resamples: number): { surfaced: boolean; direction: string | null } => {
  const tuning = tuningWithFloor(floor)
  const window = assessWindow(buildPatternDays(trial.dayKeys, trial.mood), tuning.gates)
  if (window.dark) return { surfaced: false, direction: null }

  const sleepValues = trial.sleepMinutes.map((minutes, i) => (trial.nightPresent[i] ? minutes : null))
  const tests: AssociationTest[] = [
    {
      id: SLEEP_TEST_ID,
      testKind: 'spearman',
      rows: toRows(window.days, sleepValues),
      minRows: tuning.gates.continuousMinN,
      floor: effectFloor('spearman', false, tuning.floors),
      seasonControl: false,
      group: null,
    },
    ...trial.fillerSeries.map((series, k) => ({
      id: `filler-${k}`,
      testKind: 'spearman' as const,
      rows: toRows(window.days, series),
      minRows: tuning.gates.continuousMinN,
      floor: effectFloor('spearman', false, tuning.floors),
      seasonControl: false,
      group: null,
    })),
  ]
  const observations = detectAssociations({
    tests,
    seed: trial.seed,
    splitKey: (window.days[Math.ceil(window.days.length / 2)] ?? window.days[window.days.length - 1]!).localDayKey,
    gates: tuning.gates,
    resamples,
    fdrQ: FDR_Q,
  })
  const sleepObservation = observations.find((observation) => observation.test === SLEEP_TEST_ID)
  return { surfaced: sleepObservation !== undefined, direction: sleepObservation?.direction ?? null }
}

export const simulateSleepPower = (config: SleepPowerConfig): SleepPowerCell[] => {
  const weights = new Map(config.targets.map((target) => [target, calibrateSleepWeight(target)]))
  const firstEpochDay = dayKeyToEpochDay(FIRST_DAY_KEY)
  const tallies = new Map<string, number>()
  const key = (coverage: number, target: number, days: number, floor: number): string =>
    `${coverage}|${target}|${days}|${floor}`

  for (const days of config.historyDays) {
    const dayKeys = Array.from({ length: days }, (_, i) => epochDayToDayKey(firstEpochDay + i))
    for (let seedIndex = 0; seedIndex < config.seeds; seedIndex += 1) {
      const trialSeed = `sleep-power:${days}:${seedIndex}`
      const series = buildSleepSeries(
        days,
        firstEpochDay + (seedIndex % 7),
        createSeededRng(`${trialSeed}:sleep`),
        createSeededRng(`${trialSeed}:mood`),
      )
      const missingRng = createSeededRng(`${trialSeed}:missing`)
      const nightDraws = Array.from({ length: days }, () => missingRng.next())
      const fillerRng = createSeededRng(`${trialSeed}:filler`)
      const fillerSeries = Array.from({ length: config.familySize - 1 }, () =>
        Array.from({ length: days }, () => gaussian(fillerRng)),
      )

      for (const target of config.targets) {
        const mood = moodFromSleep(series, weights.get(target)!)
        for (const coverage of config.coverages) {
          const trial: TrialInput = {
            dayKeys,
            mood,
            sleepMinutes: series.minutes,
            nightPresent: nightDraws.map((draw) => draw < coverage),
            fillerSeries,
            seed: trialSeed,
          }
          for (const floor of config.floors) {
            const { surfaced, direction } = sleepSurfaces(trial, floor, config.resamples)
            const counts = surfaced && (target === 0 || direction === 'higher')
            if (counts) {
              const cellKey = key(coverage, target, days, floor)
              tallies.set(cellKey, (tallies.get(cellKey) ?? 0) + 1)
            }
          }
        }
      }
    }
  }

  const cells: SleepPowerCell[] = []
  for (const coverage of config.coverages)
    for (const target of config.targets)
      for (const days of config.historyDays)
        for (const floor of config.floors) {
          const surfaced = tallies.get(key(coverage, target, days, floor)) ?? 0
          const interval = wilsonInterval(surfaced, config.seeds)
          cells.push({
            coverage,
            target,
            days,
            floor,
            surfaced,
            runs: config.seeds,
            rate: surfaced / config.seeds,
            low: interval.low,
            high: interval.high,
          })
        }
  return cells
}

const percent = (value: number): string => `${(value * 100).toFixed(1)}%`

export const renderTables = (cells: SleepPowerCell[], config: SleepPowerConfig): string => {
  const sections: string[] = []
  for (const coverage of config.coverages) {
    const header = [
      `### Sleep coverage ${Math.round(coverage * 100)}%`,
      '',
      `| r | days | ${config.floors.map((floor) => `floor ${floor} (95% CI)`).join(' | ')} |`,
      `|---|---|${config.floors.map(() => '---').join('|')}|`,
    ]
    for (const target of config.targets)
      for (const days of config.historyDays) {
        const entries = config.floors.map((floor) => {
          const cell = cells.find(
            (candidate) =>
              candidate.coverage === coverage &&
              candidate.target === target &&
              candidate.days === days &&
              candidate.floor === floor,
          )!
          return `${percent(cell.rate)} (${percent(cell.low)} to ${percent(cell.high)})`
        })
        const label = target === 0 ? '0 (null: false-positive rate)' : String(target)
        header.push(`| ${label} | ${days} | ${entries.join(' | ')} |`)
      }
    sections.push(header.join('\n'))
  }
  return sections.join('\n\n')
}

const argumentNumber = (name: string, fallback: number): number => {
  const match = process.argv.find((argument) => argument.startsWith(`--${name}=`))
  return match === undefined ? fallback : Number(match.slice(name.length + 3))
}

const runCli = (): void => {
  const config: SleepPowerConfig = {
    coverages: DEFAULT_COVERAGES,
    targets: DEFAULT_TARGETS,
    historyDays: DEFAULT_HISTORY_DAYS,
    floors: DEFAULT_FLOORS,
    seeds: argumentNumber('seeds', 400),
    resamples: SHIPPED_RESAMPLES,
    familySize: argumentNumber('family', CORE_FAMILY_SIZE),
  }
  console.log(`Sleep power simulation: ${config.seeds} seeds per cell, family size ${config.familySize}, ${config.resamples} resamples`)
  for (const target of config.targets) {
    const weight = calibrateSleepWeight(target)
    console.log(`target r ${target}: latent sleep weight ${weight.toFixed(4)}, realised Spearman on 400k days ${realisedSpearman(weight, 400_000, 'sleep-power:check').toFixed(4)}`)
  }
  const started = performance.now()
  const cells = simulateSleepPower(config)
  const seconds = (performance.now() - started) / 1000
  console.log(`\n${renderTables(cells, config)}`)
  console.log(`\nRuntime: ${seconds.toFixed(1)}s`)
}

if (process.argv[1]?.endsWith('run-sleep-power-simulation.ts')) runCli()
