import { prisma } from '../services/db/prisma'
import {
  dayPageCountsClientFor,
  formatDayPageCounts,
  readDayPageCounts,
  type DayPageCounts,
} from './report-day-page-counts'
import {
  aggregateCohorts,
  computeUserRetention,
  toUtcDayKey,
  type CohortRow,
  type UserRetention,
} from './report-retention-logic'

const dbLabel = (): string => {
  const raw = process.env.DATABASE_URL
  if (!raw) return '(DATABASE_URL not set)'
  try {
    const url = new URL(raw)
    const database = url.pathname.replace(/^\//, '') || '(none)'
    return `${url.host}/${database}`
  } catch {
    return '(unparseable DATABASE_URL)'
  }
}

const entryDayKey = (entry: {
  localDayKey: string | null
  capturedAt: Date | null
  createdAt: Date
}): string => {
  if (entry.localDayKey) return entry.localDayKey
  if (entry.capturedAt) return toUtcDayKey(entry.capturedAt)
  return toUtcDayKey(entry.createdAt)
}

const pct = (count: number, total: number): string =>
  total === 0 ? '  0%' : `${Math.round((count / total) * 100)}%`.padStart(4, ' ')

const formatMetricCell = (count: number, denominator: number, cohortSize: number): string => {
  if (denominator === 0) return '—'.padStart(11)
  const ratio = denominator === cohortSize ? `${count}` : `${count}/${denominator}`
  return `${ratio} (${pct(count, denominator)})`.padStart(11)
}

const formatCohortRow = (row: CohortRow): string => {
  const cells = [
    row.label.padEnd(12),
    `${row.cohortSize}`.padStart(4),
    formatMetricCell(row.d1, row.d1Denom, row.cohortSize),
    formatMetricCell(row.d2, row.d2Denom, row.cohortSize),
    formatMetricCell(row.d7, row.d7Denom, row.cohortSize),
    formatMetricCell(row.d30, row.d30Denom, row.cohortSize),
    formatMetricCell(row.week1Active, row.week1Denom, row.cohortSize),
    formatMetricCell(row.month1Active, row.month1Denom, row.cohortSize),
  ]
  return cells.join('  ')
}

const userFlag = (
  mature: boolean,
  active: boolean,
  activeLabel: string,
  inactiveLabel: string,
  immatureLabel: string,
): string => {
  if (!mature) return immatureLabel
  return active ? activeLabel : inactiveLabel
}

const printTable = (asOf: Date, users: UserRetention[], dayPage: DayPageCounts): void => {
  const { global, weekly } = aggregateCohorts(users)

  console.log('Tides — retention cohort report (read-only)')
  console.log(`Target DB:  ${dbLabel()}`)
  console.log(`As of:      ${asOf.toISOString()}`)
  console.log('')
  console.log('Convention:')
  console.log('  - Cohort = signup week (ISO Monday) from User.createdAt, UTC calendar day.')
  console.log('  - Entry day = MoodEntry.localDayKey when present (client local calendar day),')
  console.log('    else UTC calendar day of capturedAt, else of createdAt.')
  console.log('  - Day offset = entry day minus signup day, in whole calendar days.')
  console.log('  - D1/D2/D7/D30 = an entry on exactly that offset. Week-1 = any offset 1-7,')
  console.log('    Month-1 = any offset 8-30. Signup-week/UTC skew may shift a boundary entry by')
  console.log('    one day; exact-day cells are noisy at small N — use the broader measures.')
  console.log("  - Maturity gating: a user only enters a metric's denominator once that window")
  console.log('    has fully elapsed as of asOf (signup day + N <= asOf day). "—" means no user')
  console.log('    in that cohort has reached the window yet — not a 0% return rate. A cell')
  console.log('    showing count/denominator means the denominator is smaller than cohort size.')
  console.log('  - Per-user flags: ".." / "..." mark a metric the user has not yet reached')
  console.log('    (immature), distinct from "--"/"---" which mean the window elapsed with no return.')
  console.log('')

  const header = [
    'cohort'.padEnd(12),
    'size'.padStart(4),
    'D1'.padStart(11),
    'D2'.padStart(11),
    'D7'.padStart(11),
    'D30'.padStart(11),
    'wk1'.padStart(11),
    'mo1'.padStart(11),
  ].join('  ')
  console.log(header)
  console.log('-'.repeat(header.length))
  for (const row of weekly) console.log(formatCohortRow(row))
  console.log('-'.repeat(header.length))
  console.log(formatCohortRow(global))
  console.log('')

  for (const line of formatDayPageCounts(dayPage)) console.log(line)
  console.log('')

  console.log('Per-user appendix (anonymous, opaque index):')
  users.forEach((user, index) => {
    const flags = [
      userFlag(user.d1Mature, user.d1, 'D1', '--', '..'),
      userFlag(user.d2Mature, user.d2, 'D2', '--', '..'),
      userFlag(user.d7Mature, user.d7, 'D7', '--', '..'),
      userFlag(user.d30Mature, user.d30, 'D30', '---', '...'),
      userFlag(user.week1Mature, user.week1Active, 'wk1', '---', '...'),
      userFlag(user.month1Mature, user.month1Active, 'mo1', '---', '...'),
    ].join(' ')
    const lastEntry =
      user.lastEntryDay === null
        ? 'no entries'
        : `last ${user.lastEntryDay} (${user.lastEntryAgeDays}d ago)`
    console.log(
      `  user ${index + 1}  signup ${user.signupDay}  entries ${`${user.entryCount}`.padStart(3)}  ${flags}  ${lastEntry}`,
    )
  })
}

const printJson = (asOf: Date, users: UserRetention[], dayPage: DayPageCounts): void => {
  const { global, weekly } = aggregateCohorts(users)
  const payload = {
    asOf: asOf.toISOString(),
    convention: {
      cohort: 'signup ISO week (Monday) from User.createdAt, UTC calendar day',
      entryDay: 'MoodEntry.localDayKey when present, else UTC day of capturedAt, else createdAt',
      offset: 'entry day minus signup day in whole calendar days',
      maturity:
        "a user enters a metric's denominator (dNDenom / weekNDenom) only once signup day + N <= asOf day",
    },
    global,
    weekly,
    dayPage,
    users: users.map((user, index) => ({
      index: index + 1,
      signupDay: user.signupDay,
      cohortWeekStart: user.cohortWeekStart,
      entryCount: user.entryCount,
      lastEntryDay: user.lastEntryDay,
      lastEntryAgeDays: user.lastEntryAgeDays,
      cohortAgeDays: user.cohortAgeDays,
      d1: user.d1,
      d2: user.d2,
      d7: user.d7,
      d30: user.d30,
      week1Active: user.week1Active,
      month1Active: user.month1Active,
      d1Mature: user.d1Mature,
      d2Mature: user.d2Mature,
      d7Mature: user.d7Mature,
      d30Mature: user.d30Mature,
      week1Mature: user.week1Mature,
      month1Mature: user.month1Mature,
    })),
  }
  console.log(JSON.stringify(payload, null, 2))
}

const main = async (): Promise<void> => {
  const asJson = process.argv.includes('--json')
  const asOf = new Date()

  const rows = await prisma.user.findMany({
    select: {
      createdAt: true,
      moodEntries: {
        select: { localDayKey: true, capturedAt: true, createdAt: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  })

  const users = rows.map((row) =>
    computeUserRetention(
      { userCreatedAt: row.createdAt, entryDays: row.moodEntries.map(entryDayKey) },
      asOf,
    ),
  )

  const dayPage = await readDayPageCounts(dayPageCountsClientFor(prisma))

  if (asJson) printJson(asOf, users, dayPage)
  else printTable(asOf, users, dayPage)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
