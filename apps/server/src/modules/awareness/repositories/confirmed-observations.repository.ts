import type { Hypothesis, HypothesisClaim } from '@tides/awareness-engine'
import { prisma } from '../../../services/db/prisma'
import { fromClaimRow, fromHypothesisRow } from '../adapters/hypothesis-row'

export const CONFIRMED_KEYS_MAX = 12
const CLAIMS_PER_KEYS_MAX = 120
const HYPOTHESES_MAX = 36

export class ConfirmedObservationsRepository {
  private keysFor: Promise<string[]> | null = null

  private confirmedKeys = (userId: string): Promise<string[]> => {
    this.keysFor ??= prisma.awarenessClaim
      .groupBy({
        by: ['hypothesisKey'],
        where: { userId, verdict: 'confirm' },
        _max: { at: true },
        orderBy: [{ _max: { at: 'desc' } }, { hypothesisKey: 'asc' }],
        take: CONFIRMED_KEYS_MAX,
      })
      .then((rows) => rows.map((row) => row.hypothesisKey))
    return this.keysFor
  }

  loadHypotheses = async (userId: string): Promise<readonly Hypothesis[]> => {
    const keys = await this.confirmedKeys(userId)
    if (keys.length === 0) return []
    const rows = await prisma.awarenessHypothesis.findMany({
      where: { userId, key: { in: keys } },
      orderBy: [{ recordedAt: 'desc' }, { id: 'asc' }],
      take: HYPOTHESES_MAX,
      include: { evidence: { select: { evidenceId: true, weight: true } } },
    })
    return rows.flatMap((row) => {
      const hypothesis = fromHypothesisRow(row)
      return hypothesis === null ? [] : [hypothesis]
    })
  }

  loadClaims = async (userId: string): Promise<readonly HypothesisClaim[]> => {
    const keys = await this.confirmedKeys(userId)
    if (keys.length === 0) return []
    const rows = await prisma.awarenessClaim.findMany({
      where: { userId, hypothesisKey: { in: keys } },
      orderBy: [{ at: 'desc' }, { id: 'desc' }],
      take: CLAIMS_PER_KEYS_MAX,
    })
    return rows
      .reverse()
      .flatMap((row) => {
        const claim = fromClaimRow(row)
        return claim === null ? [] : [claim]
      })
  }
}
