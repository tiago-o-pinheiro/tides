import type { FastifyBaseLogger } from 'fastify'
import type { AiMemoryBlock } from '../../../services/ai/parse-ai-json'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { findMention } from '../lib/find-mention'
import { isTransactionConflict } from '../lib/is-transaction-conflict'
import { labelCandidates, type NamedKind } from '../lib/label-candidates'
import { LabelMentionRepository } from '../repositories/label-mention.repository'
import { UserLabelRepository } from '../repositories/user-label.repository'

export type RecordEntryLabelsInput = {
  userId: string
  moodEntryId: string
  block: AiMemoryBlock
  log?: FastifyBaseLogger | undefined
}

export class RecordEntryLabels {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userLabelRepository = new UserLabelRepository()
  private readonly labelMentionRepository = new LabelMentionRepository()

  execute = async (input: RecordEntryLabelsInput): Promise<void> => {
    try {
      await this.persistRetryingOnce(input)
    } catch (err) {
      input.log?.warn(
        { err, moodEntryId: input.moodEntryId },
        '[ai:dispatch] entry labels write failed',
      )
    }
  }

  private persistRetryingOnce = async (input: RecordEntryLabelsInput): Promise<void> => {
    try {
      await this.persist(input)
    } catch (err) {
      if (!isTransactionConflict(err)) throw err
      input.log?.info(
        { moodEntryId: input.moodEntryId },
        '[ai:dispatch] entry labels write conflicted, retrying once',
      )
      await this.persist(input)
    }
  }

  private persist = async ({ userId, moodEntryId, block }: RecordEntryLabelsInput): Promise<void> =>
    this.labelMentionRepository.transaction(async (tx) => {
      await this.labelMentionRepository.lockEntry(tx, moodEntryId)
      const entry = (await this.moodEntryRepository.getUnique(
        {
          where: { id: moodEntryId },
          select: { userId: true, reflection: true, capturedAt: true, safetyFlag: true },
        },
        tx,
      )) as unknown as {
        userId: string
        reflection: string
        capturedAt: Date
        safetyFlag: boolean
      } | null
      if (entry === null || entry.userId !== userId || entry.safetyFlag) return
      const reflection = entry.reflection
      if (reflection.trim().length === 0) return

      const candidates = labelCandidates(reflection, block)
      if (candidates.length === 0) return

      const existingByKind = new Map<NamedKind, Map<string, string>>()
      for (const kind of ['person', 'place'] as const) {
        const keys = [
          ...new Set(candidates.filter((item) => item.kind === kind).map((item) => item.key)),
        ]
        const labels =
          keys.length === 0 ? [] : await this.userLabelRepository.findByKeys(userId, kind, keys, tx)
        existingByKind.set(kind, new Map(labels.map((label) => [label.key, label.id])))
      }

      const tombstoned = new Set(
        (await this.labelMentionRepository.statesForEntry(moodEntryId, tx))
          .filter((state) => state.removedAt !== null)
          .map((state) => state.labelId),
      )
      const written = new Set<string>()

      const write = async (labelId: string, mention: string, span: string): Promise<void> => {
        if (tombstoned.has(labelId) || written.has(labelId)) return
        written.add(labelId)
        await this.labelMentionRepository.writeLive(
          { userId, labelId, moodEntryId, mention, span, capturedAt: entry.capturedAt },
          tx,
        )
        await this.userLabelRepository.touch(labelId, entry.capturedAt, tx)
      }

      for (const item of candidates) {
        if (item.kind === 'theme') {
          const label = await this.userLabelRepository.findOrCreate(
            userId,
            'theme',
            item.key,
            null,
            entry.capturedAt,
            tx,
          )
          await write(label.id, item.mention, item.span)
          continue
        }
        const existingId = existingByKind.get(item.kind)?.get(item.key)
        if (existingId === undefined && findMention(reflection, item.name as string) === null)
          continue
        const labelId =
          existingId ??
          (
            await this.userLabelRepository.findOrCreate(
              userId,
              item.kind,
              item.key,
              item.name,
              entry.capturedAt,
              tx,
            )
          ).id
        await write(labelId, item.mention, item.span)
      }
    })
}

export const recordEntryLabels = (input: RecordEntryLabelsInput): Promise<void> =>
  new RecordEntryLabels().execute(input)
