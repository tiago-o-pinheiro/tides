import type { Prisma } from '@prisma/client'
import {
  sortHypotheses,
  type AwarenessRepository,
  type Hypothesis,
  type HypothesisClaim,
} from '@tides/awareness-engine'
import { prisma } from '../../../services/db/prisma'
import {
  fromClaimRow,
  fromHypothesisRow,
  toClaimRow,
  toHypothesisRow,
} from '../adapters/hypothesis-row'

export class PrismaAwarenessRepository implements AwarenessRepository {
  constructor(private readonly transaction?: Prisma.TransactionClient) {}

  private get db(): Prisma.TransactionClient {
    return this.transaction ?? prisma
  }

  private run = async (work: (tx: Prisma.TransactionClient) => Promise<void>): Promise<void> => {
    if (this.transaction) await work(this.transaction)
    else await prisma.$transaction(work)
  }

  loadHypotheses = async (userId: string): Promise<readonly Hypothesis[]> => {
    const rows = await this.db.awarenessHypothesis.findMany({
      where: { userId },
      include: { evidence: { select: { evidenceId: true, weight: true } } },
    })
    const hypotheses: Hypothesis[] = []
    for (const row of rows) {
      const hypothesis = fromHypothesisRow(row)
      if (hypothesis !== null) hypotheses.push(hypothesis)
    }
    return sortHypotheses(hypotheses)
  }

  loadClaims = async (userId: string): Promise<readonly HypothesisClaim[]> => {
    const rows = await this.db.awarenessClaim.findMany({
      where: { userId },
      orderBy: [{ at: 'asc' }, { id: 'asc' }],
    })
    const claims: HypothesisClaim[] = []
    for (const row of rows) {
      const claim = fromClaimRow(row)
      if (claim !== null) claims.push(claim)
    }
    return claims
  }

  saveHypotheses = async (
    userId: string,
    change: { readonly upserted: readonly Hypothesis[]; readonly removedIds: readonly string[] },
  ): Promise<void> => {
    await this.run(async (tx) => {
      if (change.removedIds.length > 0) {
        await tx.awarenessHypothesis.deleteMany({
          where: { userId, recordId: { in: [...change.removedIds] } },
        })
      }
      for (const hypothesis of change.upserted) {
        const { userId: _owner, ...fields } = toHypothesisRow(userId, hypothesis)
        const stored = await tx.awarenessHypothesis.upsert({
          where: { userId_recordId: { userId, recordId: hypothesis.id } },
          create: { userId, ...fields },
          update: fields,
          select: { id: true, evidence: { select: { evidenceId: true } } },
        })
        const wantedIds = hypothesis.evidence.map((entry) => entry.id)
        const heldIds = new Set(stored.evidence.map((entry) => entry.evidenceId))
        await tx.awarenessEvidence.deleteMany({
          where: { userId, hypothesisId: stored.id, evidenceId: { notIn: wantedIds } },
        })
        const missing = hypothesis.evidence.filter((entry) => !heldIds.has(entry.id))
        if (missing.length > 0) {
          await tx.awarenessEvidence.createMany({
            data: missing.map((entry) => ({
              userId,
              hypothesisId: stored.id,
              evidenceId: entry.id,
              weight: entry.weight,
            })),
            skipDuplicates: true,
          })
        }
      }
    })
  }

  appendClaim = async (userId: string, claim: HypothesisClaim): Promise<void> => {
    await this.db.awarenessClaim.create({ data: toClaimRow(userId, claim) })
  }
}
