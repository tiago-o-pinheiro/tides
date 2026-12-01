import { Value } from '@sinclair/typebox/value'
import { MoodEntryRepository } from '../repositories/mood-entry.repository'
import { AffectField, AffectFieldEntry } from '../schemas/mood-entry.schema'
import { hasMood } from './_has-mood'
import { moodSlotFromDescriptor } from './_mood-slot-from-descriptor'

/**
 * One row per local day is a database constraint, so a decade of daily
 * check-ins is ~3650 rows (~200 KB on the wire). The ceiling exists only so a
 * pathological row count cannot produce an unbounded payload; it is far beyond
 * any archive a v1 user can accumulate, and when it does bite it drops the
 * oldest entries and says so on the wire rather than truncating in silence.
 */
const MAX_ARCHIVE_ENTRIES = 4000

const HIGHEST_MOOD_SLOT = 4

type ArchiveRow = {
  id: string
  capturedAt: Date
  intensity: number
  moodSlot: number | null
  descriptor: string
}

const storedSlot = (slot: number | null): number | null =>
  slot !== null && Number.isInteger(slot) && slot >= 0 && slot <= HIGHEST_MOOD_SLOT ? slot : null

const toAffectFieldEntry = (row: ArchiveRow): AffectFieldEntry => ({
  id: row.id,
  capturedAt: row.capturedAt.toISOString(),
  intensity: row.intensity,
  moodSlot: storedSlot(row.moodSlot) ?? moodSlotFromDescriptor(row.descriptor),
})

export class GetAffectFieldUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (userId: string): Promise<AffectField> => {
    const rows = await this.moodEntryRepository.getMany({
      where: { userId },
      orderBy: { capturedAt: 'desc' },
      select: { id: true, capturedAt: true, intensity: true, moodSlot: true, descriptor: true },
      take: MAX_ARCHIVE_ENTRIES + 1,
    })

    // `getMany` types its result as the whole model; the `select` above narrows
    // it at runtime to the five columns the map needs. The descriptor is read
    // here, for recovery, and never leaves this file.
    const newestFirst = rows as unknown as readonly ArchiveRow[]

    const truncated = newestFirst.length > MAX_ARCHIVE_ENTRIES
    const entries = newestFirst
      .slice(0, MAX_ARCHIVE_ENTRIES)
      .filter(hasMood)
      .reverse()
      .map(toAffectFieldEntry)

    return Value.Encode(AffectField, { entries, truncated })
  }
}
