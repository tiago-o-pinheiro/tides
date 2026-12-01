import { prisma } from '../services/db/prisma'
import { LABEL, numberFromEnv, runShowcase } from './seed-showcase-run'

const main = async (): Promise<void> => {
  const email = process.env.SEED_EMAIL
  if (!email) {
    console.error(`[${LABEL}] SEED_EMAIL is not set — pass the target account email, e.g. SEED_EMAIL=you@example.com`)
    process.exit(1)
  }
  const days = numberFromEnv('SEED_DAYS', 372)
  const insightDays = numberFromEnv('SEED_INSIGHT_DAYS', 14)

  const { user, failures } = await runShowcase({ email, days, insightDays })

  console.log('')
  console.log(`=== [${LABEL}] next step ===`)
  console.log('  Astrology is NOT switched on from here — a DB flip leaves the client holding a')
  console.log('  cached empty insight list. Toggle it in-app: Settings -> Astrology -> On.')
  console.log(`  (the stored astrologyEnabled is currently ${user.astrologyEnabled}; the toggle is still the way in)`)

  if (failures.length > 0) {
    console.log('')
    for (const failure of failures) console.error(`[${LABEL}] FAILED: ${failure}`)
    process.exitCode = 1
    return
  }
  console.log('')
  console.log(`[${LABEL}] all assertions passed`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
