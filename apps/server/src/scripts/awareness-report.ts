import { writeFileSync } from 'node:fs'
import { PrismaAwarenessRepository } from '../modules/awareness/repositories/awareness.repository'
import { prisma } from '../services/db/prisma'
import { refuseUnlessLocal } from './pattern-seed-helpers'
import { loadAwarenessEvents } from '../modules/awareness/repositories/awareness-events.repository'
import { describeThemes, renderAwarenessReport, replayAwareness } from './awareness-report-logic'

const LABEL = 'awareness-report'
const DEFAULT_EMAIL = 'awareness@tides.test'

const main = async (): Promise<void> => {
  refuseUnlessLocal(LABEL)
  const email = process.env.SEED_EMAIL || DEFAULT_EMAIL
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (!user) {
    console.error(`[${LABEL}] no user with email ${email} in the local DB`)
    process.exit(1)
  }

  const { events, entryCount } = await loadAwarenessEvents(user.id, new Date(0))
  const replay = replayAwareness({ events, userId: user.id })
  const lastDay = replay.days[replay.days.length - 1]
  const final = lastDay?.hypotheses ?? []

  const repository = new PrismaAwarenessRepository()
  const stored = await repository.loadHypotheses(user.id)
  const finalIds = new Set(final.map((hypothesis) => hypothesis.id))
  const removedIds = stored.map((hypothesis) => hypothesis.id).filter((id) => !finalIds.has(id))
  await repository.saveHypotheses(user.id, { upserted: final, removedIds })
  console.log(`[${LABEL}] persisted ${final.length} hypothesis record(s), removed ${removedIds.length}`)

  const report = renderAwarenessReport({
    email,
    generatedAt: new Date().toString(),
    entryCount,
    replay,
    themes: lastDay === undefined ? [] : describeThemes(events, lastDay.asOf),
  })
  const reportPath = process.env.REPORT_PATH
  if (reportPath) {
    writeFileSync(reportPath, report)
    console.log(`[${LABEL}] wrote ${reportPath}`)
    return
  }
  console.log(report)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
