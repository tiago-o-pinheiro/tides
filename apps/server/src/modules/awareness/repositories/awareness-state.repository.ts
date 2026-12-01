import type { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'

export type AwarenessStateRecord = {
  readonly associationsRunDay: string | null
  readonly echoesDay: string | null
  readonly echoesKey: string | null
  readonly previousEchoesKey: string | null
  readonly updatedAt: Date
}

export type AwarenessStatePatch = Partial<Omit<AwarenessStateRecord, 'updatedAt'>>

export interface AwarenessStateStore {
  load(userId: string): Promise<AwarenessStateRecord | null>
  save(userId: string, patch: AwarenessStatePatch): Promise<void>
}

export class PrismaAwarenessStateRepository implements AwarenessStateStore {
  constructor(private readonly db: Prisma.TransactionClient = prisma) {}

  load = async (userId: string): Promise<AwarenessStateRecord | null> =>
    this.db.awarenessState.findUnique({
      where: { userId },
      select: {
        associationsRunDay: true,
        echoesDay: true,
        echoesKey: true,
        previousEchoesKey: true,
        updatedAt: true,
      },
    })

  save = async (userId: string, patch: AwarenessStatePatch): Promise<void> => {
    await this.db.awarenessState.upsert({
      where: { userId },
      create: { userId, ...patch },
      update: patch,
    })
  }
}
