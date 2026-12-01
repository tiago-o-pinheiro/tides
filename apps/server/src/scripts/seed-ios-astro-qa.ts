import { lstatSync, readFileSync } from 'node:fs'
import { Prisma } from '@prisma/client'
import { getNatalChartFromBirthData } from '@tides/astro'
import { dayKeyToEpochDay } from '@tides/patterns'
import { completedLocalWeek, currentLocalWeek } from '../modules/insights/use-cases/_local-week'
import { hashPassword, validatePassword } from '../services/auth/password'
import { prisma } from '../services/db/prisma'
import { moonPhaseSnapshotForEpoch } from './pattern-seed-helpers'
import { buildIosAstroQaPlan, type IosAstroQaPlan } from './seed-ios-astro-qa-plan'

const LABEL = 'seed-ios-astro-qa'

type Options = { apply: boolean; planId?: string; passwordFile?: string }

const parseOptions = (args: string[]): Options => {
  const options: Options = { apply: false }
  const seen = new Set<string>()
  for (let index = 0; index < args.length; index++) {
    const flag = args[index]!
    if (seen.has(flag)) throw new Error(`duplicate option ${flag}`)
    seen.add(flag)
    if (flag === '--apply') options.apply = true
    else if (flag === '--plan-id' || flag === '--password-file') {
      const value = args[++index]
      if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value`)
      if (flag === '--plan-id') options.planId = value
      else options.passwordFile = value
    } else throw new Error(`unknown option ${flag}`)
  }
  if (!options.apply && (options.planId || options.passwordFile)) {
    throw new Error('--plan-id and --password-file are apply-only')
  }
  if (options.apply && (!options.planId || !options.passwordFile)) {
    throw new Error('--apply requires --plan-id and --password-file')
  }
  return options
}

const readPassword = (path: string, email: string): string => {
  const stat = lstatSync(path)
  if (!stat.isFile() || (stat.mode & 0o777) !== 0o600 || stat.uid !== process.getuid?.()) {
    throw new Error('password file must be a regular file owned by this user with mode 0600')
  }
  if (stat.size < 10 || stat.size > 210) throw new Error('password file has an invalid size')
  const password = readFileSync(path, 'utf8').replace(/\r?\n$/, '')
  if (/[\r\n]/.test(password)) throw new Error('password file must contain a single line')
  const policy = validatePassword(password, email)
  if (!policy.accepted) throw new Error(`password rejected by account policy: ${policy.rejection}`)
  return password
}

const assertAbsent = async (plan: IosAstroQaPlan): Promise<void> => {
  const existing = await prisma.user.findUnique({ where: { email: plan.email }, select: { id: true } })
  if (existing) throw new Error(`target ${plan.email} already exists; refusing to touch its data`)
}

const dayBefore = (now: Date, days: number): string =>
  new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10)

const createFixture = async (plan: IosAstroQaPlan, passwordHash: string): Promise<void> => {
  const now = new Date()
  const birth = {
    birthDate: new Date('1990-06-21T00:00:00.000Z'),
    birthTime: '09:15',
    birthPlace: 'Barcelona, Spain',
    birthPlaceLat: 41.3874,
    birthPlaceLng: 2.1686,
  }
  const chart = getNatalChartFromBirthData(birth)
  if (!chart) throw new Error('could not compute the synthetic natal chart')

  await prisma.$transaction(async (tx) => {
    // The unique email constraint also protects against concurrent fixture runs.
    const existing = await tx.user.findUnique({ where: { email: plan.email }, select: { id: true } })
    if (existing) throw new Error('target appeared after dry run; refusing to modify it')

    const user = await tx.user.create({
      data: {
        email: plan.email,
        passwordHash,
        passwordUpdatedAt: now,
        emailVerifiedAt: now,
        emailRegistrationStartedAt: now,
        name: 'Legacy Android QA',
        language: 'en',
        onboardedAt: now,
        aiReflectionsEnabled: false,
        astrologyEnabled: true,
        isPremium: true,
        ...birth,
        natalChart: chart as unknown as Prisma.InputJsonValue,
      },
    })

    for (const [index, daysAgo] of [9, 3].entries()) {
      const dayKey = dayBefore(now, daysAgo)
      const capturedAt = new Date(`${dayKey}T12:00:00.000Z`)
      await tx.moodEntry.create({
        data: {
          userId: user.id,
          intensity: index + 3,
          moodSlot: index + 1,
          descriptor: index === 0 ? 'Calm' : 'Restless',
          reflection: index === 0
            ? 'I paused by the window and watched the afternoon light change.'
            : 'I wrote down the thought that kept returning, then went for a walk.',
          capturedAt,
          createdAt: capturedAt,
          localDayKey: dayKey,
          moonPhase: moonPhaseSnapshotForEpoch(dayKeyToEpochDay(dayKey)),
          moonSign: 'Aries',
          astroSnapshot: { qaLegacyTransit: true, sign: 'Aries' },
        },
      })
    }

    const legacyContext = { qaLegacyAstrologyFixture: true, sign: 'Aries' }
    const weeklyWindowKey = completedLocalWeek(now, null, null).windowKey
    const horoscopeWindowKey = currentLocalWeek(now, null, null).windowKey
    await tx.insightItem.createMany({
      data: [
        {
          userId: user.id,
          cadence: 'weekly',
          source: 'canned',
          locale: 'en',
          title: 'QA legacy weekly astrology',
          body: 'This old weekly row deliberately mentions an astrology sign.',
          contextJson: legacyContext,
          weeklyWindowKey: `${weeklyWindowKey}|en`,
        },
        {
          userId: user.id,
          cadence: 'horoscope',
          source: 'canned',
          locale: 'en',
          title: 'QA legacy horoscope',
          body: 'This old horoscope row deliberately mentions Aries.',
          contextJson: legacyContext,
          weeklyWindowKey: `${horoscopeWindowKey}|en`,
        },
        {
          userId: user.id,
          cadence: 'natal-story',
          source: 'canned',
          locale: 'en',
          title: 'QA legacy birth chart',
          body: 'This old natal row deliberately mentions a birth chart.',
          contextJson: legacyContext,
        },
      ],
    })
  })
}

const main = async (): Promise<void> => {
  const options = parseOptions(process.argv.slice(2))
  if (process.env.NODE_ENV === 'production') throw new Error('refusing NODE_ENV=production')
  const plan = buildIosAstroQaPlan(process.env.DATABASE_URL ?? '')
  await assertAbsent(plan)
  console.log(`[${LABEL}] local database=${plan.databaseHost}/${plan.databaseName}`)
  console.log(`[${LABEL}] exact target=${plan.email} plan=${plan.planId}`)
  console.log(`[${LABEL}] creates one synthetic verified account, two journal entries with old astrology snapshots, a natal chart, and three legacy astrology insight rows; AI off; no provider call`)
  if (!options.apply) {
    console.log(`[${LABEL}] dry run only; apply with --apply --plan-id ${plan.planId} --password-file <0600 file>`)
    return
  }
  if (options.planId !== plan.planId) throw new Error('plan ID mismatch; run a new dry run')
  const password = readPassword(options.passwordFile!, plan.email)
  await createFixture(plan, await hashPassword(password))
  console.log(`[${LABEL}] created ${plan.email}; no password or database credential was printed`)
}

void main()
  .catch((error: unknown) => {
    console.error(`[${LABEL}] ${error instanceof Error ? error.message : 'unknown failure'}`)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
