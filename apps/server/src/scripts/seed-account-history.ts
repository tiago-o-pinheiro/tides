import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import '../core/typebox/register-formats'
import { prisma } from '../services/db/prisma'
import { DispatchPatternIfDueUseCase } from '../modules/insights/use-cases/dispatch-pattern-if-due.use-case'
import { GetPatternCardUseCase } from '../modules/insights/use-cases/get-pattern-card.use-case'
import {
  buildCloudFreeDays,
  buildLunarStrongPremiumDays,
  buildNoiseDays,
  buildPressureFallPremiumDays,
  ensureMigrationsApplied,
  logStub,
  refuseUnlessLocal,
  seedDays,
  type DayFixture,
} from './pattern-seed-helpers'

const LABEL = 'seed-account-history'

const SIGNALS = {
  cloud: { days: 130, build: buildCloudFreeDays, expects: 'pattern-cloud' },
  moon: { days: 145, build: buildLunarStrongPremiumDays, expects: 'pattern-moon-phase' },
  'pressure-fall': { days: 130, build: buildPressureFallPremiumDays, expects: 'pattern-pressure-fall' },
  noise: { days: 130, build: buildNoiseDays, expects: 'no pattern — pure noise' },
} as const satisfies Record<string, { days: number; build: (n: number, seed: string) => DayFixture[]; expects: string }>

type SignalName = keyof typeof SIGNALS

const DEFAULT_SIGNAL: SignalName = 'cloud'

const resolveSignal = (raw: string | undefined): SignalName => {
  if (raw === undefined || raw.length === 0) return DEFAULT_SIGNAL
  if (raw in SIGNALS) return raw as SignalName
  console.error(
    `[${LABEL}] unknown SEED_SIGNAL "${raw}" — expected one of: ${Object.keys(SIGNALS).join(', ')}`,
  )
  process.exit(1)
}

const resolveLocale = (raw: string): SupportedLocale => normalizeLocale(raw)

const main = async (): Promise<void> => {
  refuseUnlessLocal(LABEL)
  ensureMigrationsApplied(LABEL)

  const signalName = resolveSignal(process.env.SEED_SIGNAL)
  const signal = SIGNALS[signalName]

  const email = process.env.SEED_EMAIL
  if (!email) {
    console.error(`[${LABEL}] SEED_EMAIL is not set — pass the target account email, e.g. SEED_EMAIL=you@example.com`)
    process.exit(1)
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, language: true, isPremium: true },
  })
  if (!user) {
    console.error(
      `[${LABEL}] no user with email ${email} in the local DB — sign in on-device against the local server first`,
    )
    process.exit(1)
  }

  const locale = resolveLocale(user.language)
  console.log(`[${LABEL}] target user ${user.id} (locale=${locale}, premium=${user.isPremium})`)

  const deletedMood = await prisma.moodEntry.deleteMany({ where: { userId: user.id } })
  console.log(`[${LABEL}] deleted ${deletedMood.count} mood entr(y|ies) (weather snapshots cascade)`)

  const deletedInsights = await prisma.insightItem.deleteMany({
    where: { userId: user.id, cadence: { in: ['pattern', 'pattern-eval'] } },
  })
  console.log(`[${LABEL}] deleted ${deletedInsights.count} pattern/pattern-eval insight row(s)`)

  console.log(
    `[${LABEL}] seeding ${signal.days} days of planted "${signalName}" history (expects ${signal.expects})...`,
  )
  await seedDays(user.id, signal.build(signal.days, `seed-account:${signalName}:${user.id}`), locale)
  console.log(`[${LABEL}] history seeded.`)

  console.log(`[${LABEL}] dispatching pattern evaluation...`)
  await new DispatchPatternIfDueUseCase().execute({ userId: user.id, locale, log: logStub })

  const card = await new GetPatternCardUseCase().execute(user.id, locale)
  const patternRowCount = await prisma.insightItem.count({
    where: { userId: user.id, cadence: 'pattern' },
  })

  if (!card) {
    if (signalName === 'noise') {
      console.log('')
      console.log(`=== [${LABEL}] no card surfaced — expected for the "noise" signal ===`)
      return
    }
    console.error(`[${LABEL}] NO CARD SURFACED — dispatch produced no visible pattern card for this account`)
    console.error(`[${LABEL}] pattern insight rows: ${patternRowCount}`)
    process.exit(1)
  }

  const context = card.contextJson as { templateId?: string; direction?: string } | undefined
  console.log('')
  console.log(`=== [${LABEL}] pattern card surfaced ===`)
  console.log(`  signal:          ${signalName} (expects ${signal.expects})`)
  console.log(`  templateId:      ${context?.templateId}`)
  console.log(`  direction:       ${context?.direction}`)
  console.log(`  body:            ${card.body}`)
  console.log(`  pattern rows:    ${patternRowCount}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
