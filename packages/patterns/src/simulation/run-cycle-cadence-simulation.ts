import type { PatternTuning } from '../tuning'
import { PRE_4B_TUNING, SHIPPING_TUNING } from './gate-sets'
import { buildNullPopulation, ENTRY_BANDS, type NullUser } from './null-users'
import { evaluateUnderTuning } from './evaluate'
import { wilsonInterval, dayKeyToEpochDay } from '@tides/awareness-engine'

const USERS = 300
const WEEKLY_STEP_DAYS = 7
const COOLDOWN_DAYS = 35

// The engine's null surfacing rate at the shipping floors is so low that a
// cadence effect cannot be measured against it directly. This arm lowers only
// FLOORS.rho, which raises the per-evaluation false-positive rate into a
// measurable range without changing what the cadence question actually turns
// on — how much two evaluations seven days apart overlap.
const AMPLIFIED_TUNING: PatternTuning = {
  gates: SHIPPING_TUNING.gates,
  floors: { ...SHIPPING_TUNING.floors, rho: 0.15 },
}

interface CadenceOutcome {
  dispatches: number
  anyDispatch: boolean
}

const percent = (value: number): string => `${(value * 100).toFixed(2)}%`

const dispatchesOverTimeline = (
  user: NullUser,
  tuning: PatternTuning,
  stepDays: number,
): CadenceOutcome => {
  const firstEpochDay = dayKeyToEpochDay(user.input.days[0]!.localDayKey)
  const lastDispatchByEventKey = new Map<string, number>()
  let dispatches = 0

  for (let checkpoint = stepDays; checkpoint <= user.spanDays; checkpoint += stepDays) {
    const days = user.input.days.filter(
      (day) => dayKeyToEpochDay(day.localDayKey) - firstEpochDay < checkpoint,
    )
    const evaluation = evaluateUnderTuning(
      { ...user.input, days, seed: `${user.input.seed}:cp${checkpoint}` },
      tuning,
    )
    const eventKey = evaluation.servedEventKey
    if (eventKey === null) continue
    const previous = lastDispatchByEventKey.get(eventKey)
    if (previous !== undefined && checkpoint - previous < COOLDOWN_DAYS) continue
    lastDispatchByEventKey.set(eventKey, checkpoint)
    dispatches += 1
  }

  return { dispatches, anyDispatch: dispatches > 0 }
}

const printArm = (label: string, tuning: PatternTuning, users: NullUser[]): void => {
  console.log(`\n=== ${label} ===`)
  for (const [cadenceLabel, stepDays] of [
    ['CYCLE_DAYS = 14 (pre-4b)', 2 * WEEKLY_STEP_DAYS],
    ['CYCLE_DAYS = 7 (shipping)', WEEKLY_STEP_DAYS],
  ] as const) {
    const outcomes = users.map((user) => dispatchesOverTimeline(user, tuning, stepDays))
    const anyDispatch = outcomes.filter((outcome) => outcome.anyDispatch).length
    const totalDispatches = outcomes.reduce((sum, outcome) => sum + outcome.dispatches, 0)
    const interval = wilsonInterval(anyDispatch, users.length)
    console.log(
      `  ${cadenceLabel.padEnd(26)} users with >=1 false dispatch: ${anyDispatch}/${users.length} = ` +
        `${percent(anyDispatch / users.length)} [95% CI ${percent(interval.low)} – ${percent(interval.high)}]` +
        `   total false dispatches: ${totalDispatches}`,
    )
  }
}

const run = (): void => {
  const users = buildNullPopulation({
    usersPerBand: USERS,
    nullMethod: 'circular-shift',
    bands: [ENTRY_BANDS[ENTRY_BANDS.length - 1]!],
  })
  const meanSpan = users.reduce((sum, user) => sum + user.spanDays, 0) / users.length
  console.log('Cycle cadence simulation — false dispatches accumulated over each user\'s whole timeline')
  console.log(`users: ${users.length}   mean timeline: ${meanSpan.toFixed(0)} days   cooldown: ${COOLDOWN_DAYS} days`)

  printArm('shipping floors, pre-4b gates', PRE_4B_TUNING, users)
  printArm('shipping floors, shipping gates', SHIPPING_TUNING, users)
  printArm('amplified arm — shipping gates with FLOORS.rho lowered to 0.15', AMPLIFIED_TUNING, users)
}

run()
