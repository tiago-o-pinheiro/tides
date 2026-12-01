import type { FastifyBaseLogger } from 'fastify'
import { findMention, spanOfMention } from '../lib/find-mention'
import { LabelMentionRepository, type MentionSpanPlan } from '../repositories/label-mention.repository'

export type RefreshMentionSpansInput = {
  moodEntryId: string
  log?: FastifyBaseLogger | undefined
}

export class RefreshMentionSpans {
  private readonly labelMentionRepository = new LabelMentionRepository()

  execute = async ({ moodEntryId, log }: RefreshMentionSpansInput): Promise<void> => {
    try {
      await this.labelMentionRepository.refreshFromStoredReflection(
        moodEntryId,
        (reflection, mentions) => {
          const plan: MentionSpanPlan = { refreshed: [], staled: [] }
          for (const mention of mentions) {
            const found = findMention(reflection, mention.mention)
            if (found === null) {
              if (mention.staleAt === null) plan.staled.push(mention.id)
              continue
            }
            plan.refreshed.push({ id: mention.id, mention: found.text, span: spanOfMention(reflection, found) })
          }
          return plan
        },
        new Date(),
      )
    } catch (err) {
      log?.warn({ err, moodEntryId }, 'Label mention refresh failed')
    }
  }
}

export const refreshMentionSpans = (input: RefreshMentionSpansInput): Promise<void> =>
  new RefreshMentionSpans().execute(input)
