import { Value } from '@sinclair/typebox/value'
import type { DreamEntry as PrismaDreamEntry } from '@prisma/client'
import { DreamEntry } from '../schemas/dream-entry.schema'

export const encodeDreamEntry = (row: PrismaDreamEntry): DreamEntry =>
  Value.Encode(DreamEntry, {
    id: row.id,
    userId: row.userId,
    localDayKey: row.localDayKey,
    capturedAt: row.capturedAt.toISOString(),
    moodSlot: row.moodSlot,
    descriptor: row.descriptor,
    text: row.text,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  })
