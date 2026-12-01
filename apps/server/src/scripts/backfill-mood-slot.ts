import { prisma } from '../services/db/prisma'
import { moodSlotFromDescriptor } from '../modules/mood-entry/use-cases/_mood-slot-from-descriptor'

const BATCH_SIZE = 200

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

const deriveSlot = (descriptor: string): number | null => {
  try {
    return moodSlotFromDescriptor(descriptor)
  } catch {
    return null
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
      where: { moodSlot: null },
      select: { id: true, descriptor: true },
      take: BATCH_SIZE,
      orderBy: { id: 'asc' },
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    })
    if (batch.length === 0) break

    for (const row of batch) {
      scanned += 1
      const slot = deriveSlot(row.descriptor)
      if (slot === null) {
        skipped += 1
        continue
      }
      await prisma.moodEntry.update({
        where: { id: row.id },
        data: { moodSlot: slot },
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
  console.log(`  skipped (slot null): ${skipped}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
