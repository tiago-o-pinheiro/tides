import type { PatternTuning } from '../tuning'
import { PRE_4B_TUNING } from './gate-sets'
import { buildNullPopulation, ENTRY_BANDS, type NullUser } from './null-users'
import { evaluateUnderTuning } from './evaluate'
import { crossingRate, observeSpearmanEffects, type SpearmanObservation } from './floor-crossing'
import { wilsonInterval } from '@tides/awareness-engine'

const USERS_PER_BAND = 150
const CONTINUOUS_MIN_N_ARMS = [45, 30] as const
const RHO_ARMS = [0.15, 0.2, 0.25, 0.3, 0.4] as const

// Bands at or above the pre-4b maturity gate only, so every arm sees the
// identical population and the sweep isolates continuousMinN and rho.
const MATURED_BANDS = ENTRY_BANDS.filter((band) => band.min >= 60)

const percent = (value: number): string => `${(value * 100).toFixed(2)}%`

const armTuning = (continuousMinN: number, rho: number): PatternTuning => ({
  gates: { ...PRE_4B_TUNING.gates, continuousMinN },
  floors: { ...PRE_4B_TUNING.floors, rho },
})

const printSweep = (users: NullUser[]): void => {
  console.log('\n=== Surfacing rate by (continuousMinN, FLOORS.rho) — matured users only ===')
  console.log('  continuousMinN   rho    surfaced/users     rate      95% CI')
  for (const continuousMinN of CONTINUOUS_MIN_N_ARMS) {
    for (const rho of RHO_ARMS) {
      const tuning = armTuning(continuousMinN, rho)
      const surfaced = users.filter((user) => evaluateUnderTuning(user.input, tuning).surfaced).length
      const interval = wilsonInterval(surfaced, users.length)
      console.log(
        `  ${String(continuousMinN).padStart(14)}   ${rho.toFixed(2)}   ` +
          `${String(surfaced).padStart(8)}/${String(users.length).padEnd(6)} ${percent(surfaced / users.length).padStart(7)}` +
          `   [${percent(interval.low)} – ${percent(interval.high)}]`,
      )
    }
  }
}

const printPerVariableCrossing = (observations: SpearmanObservation[]): void => {
  console.log('\n=== Per-variable effect-floor crossing under the null (no downstream gates) ===')
  console.log('  A = pre-4b:   rows >= 45, |rho| >= 0.30')
  console.log('  B = shipping: rows >= 30, |rho| >= 0.40')
  console.log('  template                   A eligible  A crossed   A rate     B eligible  B crossed   B rate')
  const templates = [...new Set(observations.map((observation) => observation.templateId))].sort()
  for (const template of templates) {
    const forTemplate = observations.filter((observation) => observation.templateId === template)
    const a = crossingRate(forTemplate, 45, 0.3)
    const b = crossingRate(forTemplate, 30, 0.4)
    console.log(
      `  ${template.padEnd(26)} ${String(a.eligible).padStart(10)} ${String(a.crossed).padStart(10)} ` +
        `${(a.eligible === 0 ? 'n/a' : percent(a.crossed / a.eligible)).padStart(8)}   ` +
        `${String(b.eligible).padStart(10)} ${String(b.crossed).padStart(10)} ` +
        `${(b.eligible === 0 ? 'n/a' : percent(b.crossed / b.eligible)).padStart(8)}`,
    )
  }
  const a = crossingRate(observations, 45, 0.3)
  const b = crossingRate(observations, 30, 0.4)
  console.log(
    `  ${'ALL TEMPLATES'.padEnd(26)} ${String(a.eligible).padStart(10)} ${String(a.crossed).padStart(10)} ` +
      `${percent(a.crossed / a.eligible).padStart(8)}   ${String(b.eligible).padStart(10)} ` +
      `${String(b.crossed).padStart(10)} ${percent(b.crossed / b.eligible).padStart(8)}`,
  )
}

const run = (): void => {
  console.log('Floor sensitivity sweep — mood permuted against real Open-Meteo weather series')
  const users = buildNullPopulation({
    usersPerBand: USERS_PER_BAND,
    nullMethod: 'circular-shift',
    bands: MATURED_BANDS,
  })
  console.log(`matured users: ${users.length}  bands: ${MATURED_BANDS.map((band) => band.label).join(', ')}`)

  const observations = buildNullPopulation({ usersPerBand: 600, nullMethod: 'circular-shift' }).flatMap(
    observeSpearmanEffects,
  )
  printPerVariableCrossing(observations)
  printSweep(users)
}

run()
