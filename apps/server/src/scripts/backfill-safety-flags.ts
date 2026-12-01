import { prisma } from '../services/db/prisma'
import { runSafetyFlagBackfillIfPending } from './backfill-safety-flags-runner'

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

const main = async (): Promise<void> => {
  console.log(`Target DB:  ${dbLabel()}`)
  await runSafetyFlagBackfillIfPending({ force: true })
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
