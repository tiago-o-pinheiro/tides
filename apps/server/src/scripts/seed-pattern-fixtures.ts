import type { SupportedLocale } from '@tides/translations'
import '../core/typebox/register-formats'
import { PATTERN_COPY } from '@tides/patterns'
import { prisma } from '../services/db/prisma'
import { tidesPlusConfig } from '../services/tides-plus/config'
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
} from './pattern-seed-helpers'

const FIXTURE_EMAIL_PREFIX = 'pattern-fixture-'
const DISPATCH_LOCALE: SupportedLocale = 'en'

interface FixtureUser {
  id: string
  email: string
  isPremium: boolean
}

const createUser = async (slug: string, isPremium: boolean): Promise<FixtureUser> => {
  const email = `${FIXTURE_EMAIL_PREFIX}${slug}@tides.internal`
  const user = await prisma.user.create({
    data: { email, language: DISPATCH_LOCALE, isPremium, onboardedAt: new Date() },
    select: { id: true, email: true, isPremium: true },
  })
  return user
}

interface Check {
  name: string
  pass: boolean
  detail: string
}
const checks: Check[] = []
const record = (name: string, pass: boolean, detail = ''): void => {
  checks.push({ name, pass, detail })
}

const patternRows = (userId: string) => prisma.insightItem.findMany({ where: { userId, cadence: 'pattern' } })
const evalMarkers = (userId: string) =>
  prisma.insightItem.findMany({ where: { userId, cadence: 'pattern-eval' } })

const expectedCopy = (templateId: string, variant: string, lang: 'en' | 'es'): string => {
  const body = PATTERN_COPY[templateId]?.[variant]?.body[lang]
  if (!body) throw new Error(`No vetted copy for ${templateId}/${variant}/${lang} — catalog regression`)
  return body
}

const dispatchAndGetCard = new DispatchPatternIfDueUseCase()
const getCardUseCase = new GetPatternCardUseCase()

// While TIDES_PLUS_FREE_WHILE_SMALL is on, effectiveIsPremium ignores the
// user's own isPremium, so a downgrade cannot be observed at all. Suspending
// the flag for this one read exercises the tier guard as it will behave when
// Tides+ reactivates, without pretending the flag is off for anything else.
const withTidesPlusReactivated = async <T>(read: () => Promise<T>): Promise<T> => {
  const previous = process.env.TIDES_PLUS_FREE_WHILE_SMALL
  process.env.TIDES_PLUS_FREE_WHILE_SMALL = 'false'
  try {
    return await read()
  } finally {
    if (previous === undefined) delete process.env.TIDES_PLUS_FREE_WHILE_SMALL
    else process.env.TIDES_PLUS_FREE_WHILE_SMALL = previous
  }
}

const main = async (): Promise<void> => {
  refuseUnlessLocal('seed-pattern-fixtures')
  ensureMigrationsApplied('seed-pattern-fixtures')

  console.log(
    `[seed-pattern-fixtures] TIDES_PLUS_FREE_WHILE_SMALL=${tidesPlusConfig.freeWhileSmall()} — ` +
      'while on, every cohort is evaluated at the full manifest tier regardless of its isPremium flag',
  )
  console.log('[seed-pattern-fixtures] cleaning up prior fixture users...')
  const deleted = await prisma.user.deleteMany({ where: { email: { startsWith: FIXTURE_EMAIL_PREFIX } } })
  console.log(`[seed-pattern-fixtures] deleted ${deleted.count} prior fixture user(s)`)

  console.log('[seed-pattern-fixtures] creating cohort users...')
  const cloudFree = await createUser('cloud-free', false)
  const pressurePremium = await createUser('pressure-premium', true)
  const noiseFree = await createUser('noise-free', false)
  const immatureFree = await createUser('immature-free', false)
  const lunarPremium = await createUser('lunar-premium', true)

  console.log('[seed-pattern-fixtures] seeding history (this takes a moment)...')
  await seedDays(cloudFree.id, buildCloudFreeDays(130, 'pattern-fixture:cloud-free'))
  await seedDays(pressurePremium.id, buildPressureFallPremiumDays(130, 'pattern-fixture:pressure-premium'))
  await seedDays(noiseFree.id, buildNoiseDays(130, 'pattern-fixture:noise-free'))
  await seedDays(immatureFree.id, buildNoiseDays(25, 'pattern-fixture:immature-free'))
  await seedDays(lunarPremium.id, buildLunarStrongPremiumDays(145, 'pattern-fixture:lunar-premium'))
  console.log('[seed-pattern-fixtures] history seeded.')

  console.log('[seed-pattern-fixtures] dispatching pattern evaluation for each cohort...')
  for (const user of [cloudFree, pressurePremium, noiseFree, immatureFree, lunarPremium]) {
    await dispatchAndGetCard.execute({ userId: user.id, locale: DISPATCH_LOCALE, log: logStub })
  }

  {
    const rows = await patternRows(cloudFree.id)
    record('cloud-free: exactly one pattern row', rows.length === 1, `got ${rows.length}`)
    const cardEn = await getCardUseCase.execute(cloudFree.id, 'en')
    record('cloud-free: card exists (en)', cardEn !== null)
    const templateId = (cardEn?.contextJson as { templateId?: string } | undefined)?.templateId
    record('cloud-free: templateId = pattern-cloud', templateId === 'pattern-cloud', `got ${templateId}`)
    const direction = (cardEn?.contextJson as { direction?: string } | undefined)?.direction
    record('cloud-free: direction = higher', direction === 'higher', `got ${direction}`)
    const expectedEn = expectedCopy('pattern-cloud', 'higher', 'en')
    record('cloud-free: body matches vetted EN copy', cardEn?.body === expectedEn, `got "${cardEn?.body}"`)
    const cardEs = await getCardUseCase.execute(cloudFree.id, 'es')
    const expectedEs = expectedCopy('pattern-cloud', 'higher', 'es')
    record('cloud-free: ES call returns vetted ES copy', cardEs?.body === expectedEs, `got "${cardEs?.body}"`)
  }

  {
    const rows = await patternRows(pressurePremium.id)
    record('pressure-premium: exactly one pattern row', rows.length === 1, `got ${rows.length}`)
    const card = await getCardUseCase.execute(pressurePremium.id, 'en')
    const templateId = (card?.contextJson as { templateId?: string } | undefined)?.templateId
    record('pressure-premium: templateId = pattern-pressure-fall', templateId === 'pattern-pressure-fall', `got ${templateId}`)
    const cardEs = await getCardUseCase.execute(pressurePremium.id, 'es')
    const expectedEs = expectedCopy('pattern-pressure-fall', 'higher', 'es')
    record('pressure-premium: ES re-resolution matches vetted copy', cardEs?.body === expectedEs, `got "${cardEs?.body}"`)

    await prisma.user.update({ where: { id: pressurePremium.id }, data: { isPremium: false } })
    const downgraded = await withTidesPlusReactivated(() => getCardUseCase.execute(pressurePremium.id, 'en'))
    record('pressure-premium: downgrade guard hides premium-tier card', downgraded === null, `got ${JSON.stringify(downgraded)}`)
    const whileFree = await getCardUseCase.execute(pressurePremium.id, 'en')
    record(
      'pressure-premium: free-while-small serves the premium-tier card to a non-premium user (expected while the flag is on)',
      tidesPlusConfig.freeWhileSmall() ? whileFree !== null : whileFree === null,
      `freeWhileSmall=${tidesPlusConfig.freeWhileSmall()} card=${whileFree === null ? 'null' : 'served'}`,
    )
    await prisma.user.update({ where: { id: pressurePremium.id }, data: { isPremium: true } })
  }

  {
    const card = await getCardUseCase.execute(noiseFree.id, 'en')
    record('pure-noise: no card', card === null, `got ${JSON.stringify(card)}`)
    const markers = await evalMarkers(noiseFree.id)
    record('pure-noise: pattern-eval marker exists', markers.length === 1, `got ${markers.length}`)
    const activeEventKey = (markers[0]?.contextJson as { activeEventKey?: unknown } | undefined)?.activeEventKey
    record('pure-noise: marker activeEventKey is null', activeEventKey === null, `got ${JSON.stringify(activeEventKey)}`)
    const rows = await patternRows(noiseFree.id)
    record('pure-noise: no pattern row', rows.length === 0, `got ${rows.length}`)
  }

  {
    const card = await getCardUseCase.execute(immatureFree.id, 'en')
    record('immature: no card', card === null, `got ${JSON.stringify(card)}`)
    const markers = await evalMarkers(immatureFree.id)
    record('immature: no pattern-eval marker', markers.length === 0, `got ${markers.length}`)
    const rows = await patternRows(immatureFree.id)
    record('immature: no pattern row', rows.length === 0, `got ${rows.length}`)
  }

  {
    const rows = await patternRows(lunarPremium.id)
    record('lunar-premium: exactly one pattern row', rows.length === 1, `got ${rows.length}`)
    const card = await getCardUseCase.execute(lunarPremium.id, 'en')
    const templateId = (card?.contextJson as { templateId?: string } | undefined)?.templateId
    record('lunar-premium: templateId = pattern-moon-phase', templateId === 'pattern-moon-phase', `got ${templateId}`)
    const expectedEn = expectedCopy('pattern-moon-phase', 'full', 'en')
    record('lunar-premium: body matches vetted copy for planted bucket (full)', card?.body === expectedEn, `got "${card?.body}"`)
    const cardEs = await getCardUseCase.execute(lunarPremium.id, 'es')
    const expectedEs = expectedCopy('pattern-moon-phase', 'full', 'es')
    record('lunar-premium: ES re-resolution matches vetted copy', cardEs?.body === expectedEs, `got "${cardEs?.body}"`)

    await prisma.user.update({ where: { id: lunarPremium.id }, data: { isPremium: false } })
    const downgraded = await getCardUseCase.execute(lunarPremium.id, 'en')
    record(
      'lunar-premium: core-tier card still visible after downgrade (expected — core patterns are free-eligible)',
      downgraded !== null && (downgraded.contextJson as { templateId?: string } | undefined)?.templateId === 'pattern-moon-phase',
      `got ${JSON.stringify(downgraded?.contextJson)}`,
    )
    await prisma.user.update({ where: { id: lunarPremium.id }, data: { isPremium: true } })
  }

  console.log('[seed-pattern-fixtures] re-dispatching (idempotency check)...')
  for (const user of [cloudFree, pressurePremium, noiseFree, immatureFree, lunarPremium]) {
    const beforePattern = (await patternRows(user.id)).length
    const beforeMarkers = (await evalMarkers(user.id)).length
    await dispatchAndGetCard.execute({ userId: user.id, locale: DISPATCH_LOCALE, log: logStub })
    const afterPattern = (await patternRows(user.id)).length
    const afterMarkers = (await evalMarkers(user.id)).length
    record(
      `idempotency: ${user.email} no duplicate pattern rows`,
      beforePattern === afterPattern,
      `before=${beforePattern} after=${afterPattern}`,
    )
    record(
      `idempotency: ${user.email} no duplicate pattern-eval markers`,
      beforeMarkers === afterMarkers,
      `before=${beforeMarkers} after=${afterMarkers}`,
    )
  }

  console.log('')
  console.log('=== Pattern-detection fixture verification ===')
  const nameWidth = Math.max(...checks.map((c) => c.name.length)) + 2
  for (const check of checks) {
    const status = check.pass ? 'PASS' : 'FAIL'
    console.log(`  [${status}] ${check.name.padEnd(nameWidth)} ${check.detail}`)
  }
  const failCount = checks.filter((c) => !c.pass).length
  console.log('')
  console.log(`${checks.length - failCount}/${checks.length} checks passed.`)
  if (failCount > 0) {
    console.log(`${failCount} FAILURE(S).`)
    process.exitCode = 1
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
