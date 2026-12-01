import { getSky } from '@tides/astro'
import { prisma } from '../services/db/prisma'

const BATCH_SIZE = 200

const moonSignFor = (capturedAt: Date): string | null => {
  try {
    return getSky(capturedAt).moon.sign ?? null
  } catch {
    return null
  }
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
  console.log(`Target DB:  ${dbLabel()}`)

  let scanned = 0
  let updated = 0
  let skipped = 0

  let cursor: string | undefined

  for (;;) {
    const batch = await prisma.moodEntry.findMany({
      where: { moonSign: null },
      select: { id: true, capturedAt: true },
      take: BATCH_SIZE,
      orderBy: { id: 'asc' },
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    })
    if (batch.length === 0) break

    for (const row of batch) {
      scanned += 1
      const sign = moonSignFor(row.capturedAt)
      if (sign === null) {
        skipped += 1
        continue
      }
      await prisma.moodEntry.update({
        where: { id: row.id },
        data: { moonSign: sign },
      })
      updated += 1
    }

    cursor = batch[batch.length - 1]?.id
    if (batch.length < BATCH_SIZE) break
  }

  console.log('')
  console.log('Summary')
  console.log(`  scanned: ${scanned}`)
  console.log(`  updated: ${updated}`)
  console.log(`  skipped (sign null): ${skipped}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
