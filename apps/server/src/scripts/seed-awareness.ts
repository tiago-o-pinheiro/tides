import { AWARENESS_CONSENT_VERSIONS } from '@tides/models'
import { prisma } from '../services/db/prisma'
import { UserMemoryFactRepository } from '../modules/insights/repositories/user-memory-fact.repository'
import { loadAwarenessEvents } from '../modules/awareness/repositories/awareness-events.repository'
import { loadSurfacedImpressions, defaultAwarenessViewDeps } from '../modules/awareness/build-awareness-view'
import { PrismaAwarenessRepository } from '../modules/awareness/repositories/awareness.repository'
import { PrismaAwarenessStateRepository } from '../modules/awareness/repositories/awareness-state.repository'
import { EraseAwarenessUseCase } from '../modules/awareness/use-cases/erase-awareness.use-case'
import { PostAwarenessClaimUseCase } from '../modules/awareness/use-cases/post-awareness-claim.use-case'
import { awarenessConfig } from '../services/awareness/config'
import { replayAwareness, type ReplayDay } from './awareness-report-logic'
import {
  awarenessStory,
  describeSurfaced,
  evaluateSelfChecks,
  pickAssociationsRunDay,
  planMemoryFacts,
} from './seed-awareness-logic'
import { localDayKeyOf, toLocalDay } from './seed-showcase-logic'
import { numberFromEnv, runShowcase } from './seed-showcase-run'

const LABEL = 'seed-awareness'
const EVENING_HOUR = 18

const say = (message: string): void => console.log(`[${LABEL}] ${message}`)

const writeMemoryFacts = async (userId: string): Promise<number> => {
  const entries = await prisma.moodEntry.findMany({
    where: { userId, localDayKey: { not: null } },
    select: { id: true, localDayKey: true, capturedAt: true, intensity: true },
  })
  const today = new Date()
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const seedEntries = entries.map((entry) => {
    const [year, month, day] = entry.localDayKey!.split('-').map(Number)
    const entryMidnight = new Date(year!, month! - 1, day!)
    return {
      id: entry.id,
      localDayKey: entry.localDayKey!,
      offsetDays: Math.round((todayMidnight.getTime() - entryMidnight.getTime()) / 86_400_000),
      intensity: entry.intensity,
    }
  })

  const repository = new UserMemoryFactRepository()
  const planned = planMemoryFacts(userId, seedEntries)
  for (const fact of planned) {
    await repository.recordWithoutRemovedThemes({
      userId,
      moodEntryId: fact.moodEntryId,
      keywords: [...fact.keywords],
      moodSignal: null,
      themes: [...fact.themes],
      openThread: fact.openThread,
      lens: 'gestalt',
    })
  }
  return planned.length
}

const persistAwareness = async (userId: string, lastDay: ReplayDay, days: readonly ReplayDay[]): Promise<void> => {
  await new EraseAwarenessUseCase().execute(userId)

  const repository = new PrismaAwarenessRepository()
  const states = new PrismaAwarenessStateRepository()
  await repository.saveHypotheses(userId, { upserted: lastDay.hypotheses, removedIds: [] })
  await states.save(userId, {
    associationsRunDay: pickAssociationsRunDay(days),
    echoesDay: null,
    echoesKey: null,
    previousEchoesKey: null,
  })
  await prisma.user.update({
    where: { id: userId },
    data: {
      awarenessConsentGrantedAt: new Date(),
      awarenessConsentVersion: AWARENESS_CONSENT_VERSIONS.en.version,
      awarenessConsentLocale: 'en',
      awarenessConsentWithdrawnAt: null,
    },
  })

  const today = localDayKeyOf(toLocalDay(new Date()))
  const deps = defaultAwarenessViewDeps(repository, states)
  const { keptShown, keptSetAside } = await loadSurfacedImpressions(deps, userId)
  say(`persisted ${lastDay.hypotheses.length} record(s); the view would surface ${keptShown.length} today (${today}), ${keptSetAside.length} set aside`)
  for (const { impression } of keptShown) say(`  surfaced: ${describeSurfaced(impression)}`)
  if (!awarenessConfig.enabled()) say('AWARENESS_ENABLED is not set for this process; the server that serves the app needs AWARENESS_ENABLED=1')

  if (process.env.SEED_AWARENESS_CONFIRM !== '1') return
  const strongest = keptShown.find(({ impression }) => impression.state === 'unverified')
  if (strongest === undefined) {
    say('SEED_AWARENESS_CONFIRM=1 but no unconfirmed conclusion is surfaced; nothing confirmed')
    return
  }
  if (!awarenessConfig.enabled()) {
    say('SEED_AWARENESS_CONFIRM=1 needs AWARENESS_ENABLED=1 in this process; nothing confirmed')
    return
  }
  await new PostAwarenessClaimUseCase().execute(userId, { key: strongest.impression.key, verdict: 'confirm' }, today)
  say(`confirmed ${describeSurfaced(strongest.impression)}`)
}

const main = async (): Promise<void> => {
  const email = process.env.SEED_EMAIL
  if (!email) {
    console.error(`[${LABEL}] SEED_EMAIL is not set — pass the target account email, e.g. SEED_EMAIL=awareness@tides.test`)
    process.exit(1)
  }
  const days = numberFromEnv('SEED_DAYS', 372)
  const insightDays = numberFromEnv('SEED_INSIGHT_DAYS', 14)

  if (new Date().getHours() < EVENING_HOUR) {
    say(`local time is before ${EVENING_HOUR}:00 — today's evening prose and the daily insight register will be off (running anyway)`)
  }

  const { user, failures } = await runShowcase({ email, days, insightDays, story: awarenessStory })

  const written = await writeMemoryFacts(user.id)
  say(`wrote ${written} memory fact(s) (gestalt, moodSignal null), replacing any AI-extracted ones`)

  const { events } = await loadAwarenessEvents(user.id, new Date(0))
  const replay = replayAwareness({ events, userId: user.id })
  const lastDay = replay.days[replay.days.length - 1]
  if (lastDay === undefined) {
    console.error(`[${LABEL}] FAILED: replay found no check-in days`)
    process.exitCode = 1
    return
  }

  const checks = evaluateSelfChecks(lastDay.observations)
  console.log('')
  console.log(`=== [${LABEL}] self-checks (as of ${lastDay.asOf}) ===`)
  for (const check of checks) {
    console.log(`  ${check.passed ? 'PASS' : 'FAIL'}  ${check.name}`)
    console.log(`        ${check.observed}`)
  }

  const showcaseFailed = failures.length > 0
  for (const failure of failures) console.error(`[${LABEL}] showcase assertion FAILED: ${failure}`)
  const checksFailed = checks.some((check) => !check.passed)
  if (checksFailed || showcaseFailed) {
    process.exitCode = 1
    return
  }
  say('all self-checks passed')
  await persistAwareness(user.id, lastDay, replay.days)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
