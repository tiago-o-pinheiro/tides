import { PRE_4B_TUNING, SHIPPING_TUNING } from './gate-sets'
import { buildNullPopulation, ENTRY_BANDS, type NullUser } from './null-users'
import { evaluateUnderTuning, type Evaluation } from './evaluate'
import { clusterBootstrapDifference, mcnemarExactP, wilsonInterval, type PairedOutcome, type NullMethod } from '@tides/awareness-engine'

const USERS_PER_BAND = 1000
const BOOTSTRAP_RESAMPLES = 4000

interface Row {
  user: NullUser
  pre4b: Evaluation
  shipping: Evaluation
}

const percent = (value: number): string => `${(value * 100).toFixed(2)}%`

const rateLine = (label: string, successes: number, trials: number): string => {
  if (trials === 0) return `${label.padEnd(34)} n/a (0 users)`
  const interval = wilsonInterval(successes, trials)
  return (
    `${label.padEnd(34)} ${String(successes).padStart(5)}/${String(trials).padEnd(5)} ` +
    `= ${percent(successes / trials).padStart(7)}  [95% CI ${percent(interval.low)} – ${percent(interval.high)}]`
  )
}

const countBy = (rows: Row[], pick: (row: Row) => string[]): Map<string, number> => {
  const counts = new Map<string, number>()
  for (const row of rows) for (const key of pick(row)) counts.set(key, (counts.get(key) ?? 0) + 1)
  return counts
}

const printTemplateTable = (rows: Row[]): void => {
  const pre4b = countBy(rows, (row) => row.pre4b.templateIds)
  const shipping = countBy(rows, (row) => row.shipping.templateIds)
  const templates = [...new Set([...pre4b.keys(), ...shipping.keys()])].sort()
  console.log('  template                        pre-4b  shipping')
  if (templates.length === 0) console.log('  (no template surfaced under either gate set)')
  for (const template of templates) {
    console.log(
      `  ${template.padEnd(28)} ${String(pre4b.get(template) ?? 0).padStart(8)}  ${String(
        shipping.get(template) ?? 0,
      ).padStart(8)}`,
    )
  }
}

const printPopulation = (users: NullUser[]): void => {
  const windows = new Set(users.map((user) => user.weatherWindowId))
  const mean = (pick: (user: NullUser) => number): string =>
    (users.reduce((sum, user) => sum + pick(user), 0) / users.length).toFixed(2)
  console.log(
    `  users=${users.length}  distinct weather windows=${windows.size}  ` +
      `mean entries=${mean((user) => user.entryCount)}  mean span=${mean((user) => user.spanDays)}  ` +
      `mean weather coverage=${mean((user) => user.weatherCoverage)}`,
  )
}

const printArm = (method: NullMethod, rows: Row[]): void => {
  console.log(`\n=== null construction: ${method} ===`)
  printPopulation(rows.map((row) => row.user))

  console.log('\n  Surfacing rate — any verdict emitted by the engine')
  console.log(
    '  ' + rateLine('pre-4b gates (60/45/0.30)', rows.filter((row) => row.pre4b.surfaced).length, rows.length),
  )
  console.log(
    '  ' + rateLine('shipping gates (45/30/0.40)', rows.filter((row) => row.shipping.surfaced).length, rows.length),
  )

  console.log('\n  Surfacing rate — verdict with shippable copy (what a user would actually see)')
  console.log(
    '  ' + rateLine('pre-4b gates (60/45/0.30)', rows.filter((row) => row.pre4b.servable).length, rows.length),
  )
  console.log(
    '  ' + rateLine('shipping gates (45/30/0.40)', rows.filter((row) => row.shipping.servable).length, rows.length),
  )

  const onlyPre4b = rows.filter((row) => row.pre4b.surfaced && !row.shipping.surfaced).length
  const onlyShipping = rows.filter((row) => !row.pre4b.surfaced && row.shipping.surfaced).length
  const outcomes: PairedOutcome[] = rows.map((row) => ({
    clusterId: row.user.weatherWindowId,
    baseline: row.pre4b.surfaced,
    proposed: row.shipping.surfaced,
  }))
  const bootstrap = clusterBootstrapDifference(outcomes, BOOTSTRAP_RESAMPLES, `null-sim-bootstrap:${method}`)

  console.log('\n  Paired comparison (same simulated user, same data, both gate sets)')
  console.log(`    surfaced under pre-4b gates only   : ${onlyPre4b}`)
  console.log(`    surfaced under shipping gates only : ${onlyShipping}`)
  console.log(`    McNemar exact two-sided p   : ${mcnemarExactP(onlyPre4b, onlyShipping).toFixed(4)}`)
  console.log(
    `    shipping − pre-4b                  : ${percent(bootstrap.difference)} ` +
      `[95% cluster-bootstrap CI ${percent(bootstrap.interval.low)} – ${percent(bootstrap.interval.high)}]`,
  )

  console.log('\n  By entry-count band (pre-4b / shipping, any verdict)')
  for (const band of ENTRY_BANDS) {
    const inBand = rows.filter((row) => row.user.band === band.label)
    console.log(
      '  ' +
        rateLine(
          `${band.label} pre-4b`,
          inBand.filter((row) => row.pre4b.surfaced).length,
          inBand.length,
        ),
    )
    console.log(
      '  ' +
        rateLine(
          `${band.label} shipping`,
          inBand.filter((row) => row.shipping.surfaced).length,
          inBand.length,
        ),
    )
  }

  console.log('\n  By tier (any verdict)')
  for (const tier of ['free', 'full'] as const) {
    const inTier = rows.filter((row) => row.user.tier === tier)
    console.log('  ' + rateLine(`${tier} pre-4b`, inTier.filter((row) => row.pre4b.surfaced).length, inTier.length))
    console.log('  ' + rateLine(`${tier} shipping`, inTier.filter((row) => row.shipping.surfaced).length, inTier.length))
  }

  console.log('\n  Verdicts by template (counts across all surfacing users)')
  printTemplateTable(rows)
}

const run = (): void => {
  console.log('Null gate simulation — mood permuted against real Open-Meteo weather series')
  console.log(`users per entry band: ${USERS_PER_BAND}   bands: ${ENTRY_BANDS.map((b) => b.label).join(', ')}`)

  for (const method of ['shuffle', 'circular-shift'] as const) {
    const rows = buildNullPopulation({ usersPerBand: USERS_PER_BAND, nullMethod: method }).map((user) => ({
      user,
      pre4b: evaluateUnderTuning(user.input, PRE_4B_TUNING),
      shipping: evaluateUnderTuning(user.input, SHIPPING_TUNING),
    }))
    printArm(method, rows)
  }
}

run()
