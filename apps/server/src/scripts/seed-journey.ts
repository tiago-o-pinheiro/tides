import { Prisma } from '@prisma/client'
import { getSky, getTransitSnapshot } from '@tides/astro'
import { normalizeLocale } from '@tides/translations'
import { prisma } from '../services/db/prisma'
import { type Locale } from './seed-journey-content'
import { buildJourneyDay } from './seed-journey-logic'

const MAX_DAYS = 366

const resolveLocale = (language: string | null | undefined): Locale => {
  return normalizeLocale(language)
}

const dayKeyOf = (date: Date): string => date.toISOString().slice(0, 10)

const moonPhaseSnapshotFor = (date: Date): Prisma.InputJsonValue => {
  const { moonPhase } = getSky(date)
  return {
    phase: moonPhase.phase,
    illumination: moonPhase.illumination,
    age: moonPhase.age,
  }
}

const usage = (): void => {
  console.error('Usage: bun run seed <email> <number_of_days>')
  console.error('Example: bun run seed alguien@example.com 30')
}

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
  const [email, daysArg] = process.argv.slice(2)

  if (!email || !daysArg) {
    usage()
    process.exit(1)
  }

  const days = Number(daysArg)
  if (!Number.isInteger(days) || days <= 0) {
    console.error(`Invalid <number_of_days>: "${daysArg}". Must be a positive integer.`)
    process.exit(1)
  }
  if (days > MAX_DAYS) {
    console.error(`<number_of_days> capped at ${MAX_DAYS}. Got ${days}.`)
    process.exit(1)
  }

  console.log(`Target DB:  ${dbLabel()}`)

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      language: true,
      birthPlaceLat: true,
      birthPlaceLng: true,
    },
  })

  if (!user) {
    console.error(`No user found for email "${email}". Nothing created.`)
    process.exit(1)
  }

  const locale = resolveLocale(user.language)
  console.log(`User:       ${user.email} (${user.id})`)
  console.log(`Locale:     ${locale}`)
  console.log(`Days:       ${days}`)

  const today = new Date()
  const todayUtcMidnight = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  )

  let created = 0
  let skipped = 0
  let empty = 0

  for (let offset = 0; offset < days; offset += 1) {
    const day = new Date(todayUtcMidnight)
    day.setUTCDate(day.getUTCDate() - offset)
    const localDayKey = dayKeyOf(day)

    const generated = buildJourneyDay(user.id, localDayKey, locale)
    if (!generated) {
      empty += 1
      continue
    }

    const existing = await prisma.moodEntry.findUnique({
      where: { userId_localDayKey: { userId: user.id, localDayKey } },
      select: { id: true },
    })
    if (existing) {
      skipped += 1
      continue
    }

    const { capturedAt } = generated

    const astroSnapshot =
      user.birthPlaceLat != null && user.birthPlaceLng != null
        ? getTransitSnapshot(capturedAt)
        : null

    let moonSign: string | null = null
    try {
      moonSign = getSky(capturedAt).moon.sign ?? null
    } catch {
      moonSign = null
    }

    try {
      await prisma.moodEntry.create({
        data: {
          intensity: generated.intensity,
          moodSlot: generated.moodSlot,
          descriptor: generated.descriptor,
          reflection: generated.reflection,
          capturedAt,
          localDayKey,
          moonPhase: moonPhaseSnapshotFor(capturedAt),
          moonSign,
          astroSnapshot:
            astroSnapshot !== null
              ? (astroSnapshot as unknown as Prisma.InputJsonValue)
              : Prisma.DbNull,
          weatherSnapshot: {
            create: { ...generated.weather, sunriseAt: null, sunsetAt: null },
          },
          user: { connect: { id: user.id } },
        },
      })
      created += 1
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        skipped += 1
        continue
      }
      throw error
    }
  }

  console.log('')
  console.log('Summary')
  console.log(`  days considered: ${days}`)
  console.log(`  entries created: ${created}`)
  console.log(`  skipped (already existed): ${skipped}`)
  console.log(`  left empty (gap): ${empty}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
