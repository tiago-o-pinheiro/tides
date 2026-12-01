import type { Prisma } from '@prisma/client'
import { type Models } from '@tides/models'
import { prisma } from '../../../services/db/prisma'
import {
  isConsentEffective,
  readAwarenessConsent,
  type AwarenessConsentRecord,
} from '../adapters/awareness-consent.adapter'

export type AwarenessConsentSnapshot = {
  readonly consent: AwarenessConsentRecord
  readonly birthDate: Date | null
  readonly termsAcceptedVersion: string | null
}

export type AwarenessConsentGrant = {
  readonly version: string
  readonly locale: Models.AwarenessConsentLocale
}

export interface AwarenessConsentStore {
  read(userId: string): Promise<AwarenessConsentSnapshot | null>
  isEffective(userId: string, now: Date): Promise<boolean>
  grant(userId: string, grant: AwarenessConsentGrant, now: Date): Promise<void>
  withdraw(userId: string, now: Date): Promise<void>
  markIntroShown(userId: string, now: Date): Promise<void>
}

const consentSelect = {
  awarenessConsentGrantedAt: true,
  awarenessConsentVersion: true,
  awarenessConsentLocale: true,
  awarenessConsentWithdrawnAt: true,
  birthDate: true,
  termsAcceptedVersion: true,
} as const

export class PrismaAwarenessConsentRepository implements AwarenessConsentStore {
  constructor(private readonly transaction?: Prisma.TransactionClient) {}

  private get db(): Prisma.TransactionClient {
    return this.transaction ?? prisma
  }

  read = async (userId: string): Promise<AwarenessConsentSnapshot | null> => {
    const user = await this.db.user.findUnique({ where: { id: userId }, select: consentSelect })
    return user === null ? null : {
          consent: readAwarenessConsent(user),
          birthDate: user.birthDate,
          termsAcceptedVersion: user.termsAcceptedVersion,
        }
  }

  isEffective = async (userId: string, now: Date): Promise<boolean> => {
    const snapshot = await this.read(userId)
    return snapshot !== null && isConsentEffective(snapshot.consent, snapshot.birthDate, now)
  }

  grant = async (userId: string, { version, locale }: AwarenessConsentGrant, now: Date): Promise<void> => {
    const operations = [
      this.db.user.update({
        where: { id: userId },
        data: {
          awarenessConsentGrantedAt: now,
          awarenessConsentVersion: version,
          awarenessConsentLocale: locale,
          awarenessConsentWithdrawnAt: null,
        },
      }),
      this.db.user.updateMany({
        where: { id: userId, awarenessIntroShownAt: null },
        data: { awarenessIntroShownAt: now },
      }),
      this.db.awarenessState.upsert({ where: { userId }, create: { userId }, update: {} }),
    ]
    if (this.transaction) {
      for (const operation of operations) await operation
    } else await prisma.$transaction(operations)
  }

  withdraw = async (userId: string, now: Date): Promise<void> => {
    await this.db.user.update({ where: { id: userId }, data: { awarenessConsentWithdrawnAt: now } })
  }

  markIntroShown = async (userId: string, now: Date): Promise<void> => {
    await this.db.user.updateMany({ where: { id: userId, awarenessIntroShownAt: null }, data: { awarenessIntroShownAt: now } })
  }
}
