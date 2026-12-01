import { lstatSync, readFileSync } from 'node:fs'
import { Prisma } from '@prisma/client'
import { dayKeyToEpochDay } from '@tides/patterns'
import type { SupportedLocale } from '@tides/translations'
import '../core/typebox/register-formats'
import { getEssayCatalog } from '../modules/essays/adapters/essay-catalog'
import { DispatchPatternIfDueUseCase } from '../modules/insights/use-cases/dispatch-pattern-if-due.use-case'
import { GetPatternCardUseCase } from '../modules/insights/use-cases/get-pattern-card.use-case'
import { hashPassword, validatePassword } from '../services/auth/password'
import { prisma } from '../services/db/prisma'
import { moonPhaseSnapshotForEpoch } from './pattern-seed-helpers'
import { REFLECTIONS, type Station } from './seed-journey-content'
import { moodWordForSlot } from './seed-mood-slot'
import {
  buildReviewPlan,
  REVIEW_ESSAY_ID,
  reviewDreamDayKeys,
  type ReviewPlan,
} from './seed-app-review-plan'

const LABEL = 'seed-app-review'
const STATION_BY_MOOD_SLOT: readonly Station[] = ['calm', 'calm', 'steady', 'restless', 'heavy']
const DREAMS: Record<SupportedLocale, readonly string[]> = {
  en: [
    'I dreamed I was walking beside a quiet river. I remember the sound of the water more than where I was going.',
    'I was looking for a room in a familiar house. Each door opened onto a different afternoon.',
    'In the dream I missed a train, then sat down and watched the light move across the platform.',
  ],
  es: [
    'He soñado que caminaba junto a un río tranquilo. Recuerdo más el sonido del agua que el lugar al que iba.',
    'Buscaba una habitación en una casa conocida. Cada puerta daba a una tarde distinta.',
    'En el sueño perdía un tren. Luego me sentaba a mirar cómo cambiaba la luz en el andén.',
  ],
  'pt-br': [
    'Sonhei que caminhava ao lado de um rio calmo. Lembro mais do som da água do que do lugar para onde ia.',
    'Eu procurava um quarto numa casa conhecida. Cada porta se abria para uma tarde diferente.',
    'No sonho, perdi um trem. Depois me sentei e observei a luz mudar na plataforma.',
  ],
}

type Options = {
  apply: boolean
  production: boolean
  planId?: string
  passwordFile?: string
  qaLocale?: SupportedLocale
}

const parseOptions = (args: string[]): Options => {
  const options: Options = { apply: false, production: false }
  const seen = new Set<string>()
  for (let index = 0; index < args.length; index++) {
    const flag = args[index]!
    if (seen.has(flag)) throw new Error(`duplicate option ${flag}`)
    seen.add(flag)
    if (flag === '--apply') options.apply = true
    else if (flag === '--production') options.production = true
    else if (flag === '--plan-id' || flag === '--password-file' || flag === '--qa-locale') {
      const value = args[++index]
      if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value`)
      if (flag === '--plan-id') options.planId = value
      if (flag === '--password-file') options.passwordFile = value
      if (flag === '--qa-locale') {
        if (!['en', 'es', 'pt-br'].includes(value)) throw new Error('--qa-locale must be en, es, or pt-br')
        options.qaLocale = value as SupportedLocale
      }
    } else throw new Error(`unknown option ${flag}`)
  }
  if (!options.apply && (options.planId || options.passwordFile || options.production)) {
    throw new Error('--plan-id, --password-file and --production are apply-only options')
  }
  if (options.apply && (!options.planId || !options.passwordFile)) {
    throw new Error('--apply requires both --plan-id and --password-file')
  }
  return options
}

const readReviewPassword = (filePath: string, email: string): string => {
  const stat = lstatSync(filePath)
  if (!stat.isFile() || (stat.mode & 0o777) !== 0o600 || stat.uid !== process.getuid?.()) {
    throw new Error('password file must be a regular file owned by this user with mode 0600')
  }
  if (stat.size < 10 || stat.size > 210) throw new Error('password file has an invalid size')
  const raw = readFileSync(filePath, 'utf8')
  const password = raw.replace(/\r?\n$/, '')
  if (/[\r\n]/.test(password)) throw new Error('password file must contain a single line')
  const policy = validatePassword(password, email)
  if (!policy.accepted) throw new Error(`password rejected by account policy: ${policy.rejection}`)
  return password
}

const assertEmptyTarget = async (email: string): Promise<void> => {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (existing) throw new Error(`target ${email} already exists; no existing account or data will be modified`)
}

const writeReviewAccount = async (plan: ReviewPlan, passwordHash: string): Promise<string> => {
  const capturedAt = (dayKey: string): Date => new Date(`${dayKey}T12:00:00.000Z`)
  return prisma.$transaction(async (tx) => {
    // Repeat the absence check inside the write transaction. The unique email
    // constraint is the final guard if two provisioning attempts race.
    const existing = await tx.user.findUnique({ where: { email: plan.email }, select: { id: true } })
    if (existing) throw new Error('target appeared after dry run; refusing to modify it')
    const now = new Date()
    const user = await tx.user.create({
      data: {
        email: plan.email,
        passwordHash,
        passwordUpdatedAt: now,
        emailVerifiedAt: now,
        emailRegistrationStartedAt: now,
        lastSignedInAt: null,
        language: plan.locale,
        name: 'Tides Review',
        onboardedAt: now,
        aiReflectionsEnabled: false,
        astrologyEnabled: false,
        dreamJournalEnabled: true,
        resurfacingEnabled: true,
        roomSkyExcluded: true,
        locationLabel: null,
        locationLat: null,
        locationLng: null,
        birthDate: null,
        birthTime: null,
        birthPlace: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
        natalChart: Prisma.DbNull,
      },
    })
    await tx.moodEntry.createMany({
      data: plan.days.map((day, index) => {
        const station = STATION_BY_MOOD_SLOT[day.moodSlot]!
        const lines = REFLECTIONS[plan.locale][station]
        const at = capturedAt(day.localDayKey)
        return {
          userId: user.id,
          intensity: day.intensity,
          moodSlot: day.moodSlot,
          descriptor: moodWordForSlot(plan.locale, day.moodSlot),
          reflection: lines[index % lines.length]!,
          capturedAt: at,
          createdAt: at,
          localDayKey: day.localDayKey,
          moonPhase: moonPhaseSnapshotForEpoch(dayKeyToEpochDay(day.localDayKey)),
          moonSign: null,
          astroSnapshot: Prisma.DbNull,
        }
      }),
    })
    const entryIds = await tx.moodEntry.findMany({
      where: { userId: user.id },
      select: { id: true, localDayKey: true },
    })
    const idsByDay = new Map(entryIds.map((entry) => [entry.localDayKey, entry.id]))
    if (idsByDay.size !== plan.days.length) throw new Error('mood row count changed inside transaction')
    await tx.weatherSnapshot.createMany({
      data: plan.days.map((day) => ({
        moodEntryId: idsByDay.get(day.localDayKey)!,
        ...day.weather,
        isDay: true,
        isReplayFetched: false,
        isLiveAnchored: true,
        createdAt: capturedAt(day.localDayKey),
      })),
    })
    await tx.dreamEntry.createMany({
      data: reviewDreamDayKeys(plan).map((dayKey, index) => ({
        userId: user.id,
        localDayKey: dayKey,
        capturedAt: capturedAt(dayKey),
        moodSlot: 1,
        descriptor: moodWordForSlot(plan.locale, 1),
        text: DREAMS[plan.locale][index]!,
        createdAt: capturedAt(dayKey),
      })),
    })
    await tx.essayState.create({
      data: { userId: user.id, essayId: REVIEW_ESSAY_ID, pinnedAt: now },
    })
    return user.id
  }, { timeout: 120_000 })
}

const main = async (): Promise<void> => {
  const options = parseOptions(process.argv.slice(2))
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) throw new Error('DATABASE_URL is required')
  const plan = buildReviewPlan(databaseUrl, new Date(), options.qaLocale)
  const isLocal = new Set(['localhost', '127.0.0.1', 'postgres']).has(plan.databaseHost)
  if (options.apply && options.production !== !isLocal) {
    throw new Error(isLocal ? '--production must not be used for a local DB' : 'remote DB apply requires --production')
  }
  const catalog = getEssayCatalog()
  if (catalog.problems.length || !catalog.byLocale[plan.locale].some((essay) =>
    essay.id === REVIEW_ESSAY_ID && essay.tags.includes('general'))) {
    throw new Error('localized review essay is absent or invalid')
  }
  await assertEmptyTarget(plan.email)
  console.log(`[${LABEL}] database=${plan.databaseHost}/${plan.databaseName}`)
  console.log(`[${LABEL}] target=${plan.email} locale=${plan.locale} plan=${plan.planId}`)
  console.log(`[${LABEL}] creates: 1 verified/onboarded user, ${plan.days.length} mood entries and weather snapshots, 3 dreams, 1 saved essay; AI off; no birth, chart, sign, astrology, or location coordinates`)
  if (!options.apply) {
    console.log(`[${LABEL}] dry run complete; no writes. Apply requires --apply --plan-id ${plan.planId} --password-file <0600 file>${isLocal ? '' : ' --production'}`)
    return
  }
  if (options.planId !== plan.planId) throw new Error('plan ID mismatch; run a new dry run against this database')
  const password = readReviewPassword(options.passwordFile!, plan.email)
  const passwordHash = await hashPassword(password)
  const userId = await writeReviewAccount(plan, passwordHash)
  // Pattern evaluation is local and canned. It is deliberately outside the
  // transaction: it may be retried by the normal check-in path if unavailable.
  await new DispatchPatternIfDueUseCase().execute({ userId, locale: plan.locale })
  const card = await new GetPatternCardUseCase().execute(userId, plan.locale, false)
  console.log(`[${LABEL}] created review account ${plan.email}; visible non-astrology pattern card=${card ? 'yes' : 'no'}`)
  console.log(`[${LABEL}] no password or database credential was printed`)
}

void main()
  .catch((error: unknown) => {
    console.error(`[${LABEL}] ${error instanceof Error ? error.message : 'unknown failure'}`)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
