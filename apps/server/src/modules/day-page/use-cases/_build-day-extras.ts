import type { EntryReply } from '@prisma/client'
import type { Models } from '@tides/models'
import { UserMemoryFactRepository } from '../../insights/repositories/user-memory-fact.repository'
import { LabelMentionRepository, type LiveEntryMention } from '../repositories/label-mention.repository'
import { ThreadChoiceRepository } from '../repositories/thread-choice.repository'
import { openThreadLabel } from './_open-thread-label'
import { replyStateOf, type ReplyStateEntry, type ReplyStateUser } from './_reply-state'
import { toThreadOffer } from './_thread-offer'

const themeKeysOf = (themes: unknown): Set<string> =>
  new Set(Array.isArray(themes) ? themes.filter((theme): theme is string => typeof theme === 'string') : [])

const toEntryLabel = (mention: LiveEntryMention): Models.EntryLabel => ({
  labelId: mention.label.id,
  kind: mention.label.kind,
  key: mention.label.key,
  display: mention.label.display,
  span: mention.span,
})

export const liveLabelsOf = async (
  moodEntryId: string,
  entry: ReplyStateEntry,
  themes: unknown,
  mentionRepository: LabelMentionRepository = new LabelMentionRepository(),
): Promise<Models.EntryLabel[]> => {
  if (entry.safetyFlag) return []
  const themeKeys = themeKeysOf(themes)
  const mentions = await mentionRepository.liveForEntry(moodEntryId)
  return mentions
    .filter((mention) => mention.label.kind !== 'theme' || themeKeys.has(mention.label.key))
    .map(toEntryLabel)
}

export const buildDayExtras = async (
  moodEntryId: string,
  entry: ReplyStateEntry,
  user: ReplyStateUser,
  replies: readonly EntryReply[],
): Promise<Models.DayExtras> => {
  if (entry.safetyFlag) return { labels: [], thread: null, ...replyStateOf(entry, user, replies) }

  const [fact, choice] = await Promise.all([
    new UserMemoryFactRepository().getOne({
      where: { moodEntryId },
      select: { themes: true, openThread: true },
    }),
    new ThreadChoiceRepository().findByEntry(moodEntryId),
  ])
  const offeredLabel = fact ? openThreadLabel(fact.openThread) : null

  return {
    labels: await liveLabelsOf(moodEntryId, entry, fact?.themes ?? []),
    thread: choice
      ? toThreadOffer(choice)
      : offeredLabel === null
        ? null
        : { label: offeredLabel, state: 'open', threadId: null },
    ...replyStateOf(entry, user, replies),
  }
}
