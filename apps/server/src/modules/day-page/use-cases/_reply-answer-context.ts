import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import type {
  ReplyAnswerObservation,
  ReplyAnswerPassage,
} from '../../../services/ai/reply/build-reply-answer-prompt'
import { loadSeenObservations } from '../../awareness/load-seen-observations'
import { loadEarlierPassages, whenWordsOf } from '../../insights/use-cases/_reading-earlier'
import { loadLiveLabelRefs } from '../../insights/use-cases/_reading-labels'
import { UserMemoryFactRepository } from '../../insights/repositories/user-memory-fact.repository'
import { labelNameOf } from '../lib/label-name'
import { UserLabelRepository, type RecentLiveLabel } from '../repositories/user-label.repository'

export const OTHER_LABELS_MAX = 8
const OTHER_LABELS_FETCH = OTHER_LABELS_MAX * 3

export type ReplyAnswerContext = {
  labels: string[]
  earlier: ReplyAnswerPassage[]
  observations: ReplyAnswerObservation[]
}

export type ReplyAnswerContextInput = {
  userId: string
  entry: { id: string; reflection: string; capturedAt: Date; localDayKey: string | null }
  locale: SupportedLocale
  now: Date
  log?: FastifyBaseLogger | undefined
}

const stringsOf = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

const distinct = (names: readonly (string | null)[]): string[] => [
  ...new Set(names.filter((name): name is string => name !== null)),
]

export const labelStillLive = (label: RecentLiveLabel): boolean =>
  label.mentions.some(({ mention, span, moodEntry }) => {
    if (!moodEntry.reflection.includes(span) || !moodEntry.reflection.includes(mention)) return false
    return label.kind !== 'theme' || stringsOf(moodEntry.memoryFact?.themes).includes(label.key)
  })

export const loadReplyAnswerContext = async (input: ReplyAnswerContextInput): Promise<ReplyAnswerContext> => {
  const { userId, entry, locale, log } = input
  const todayKey = entry.localDayKey ?? entry.capturedAt.toISOString().slice(0, 10)
  const fact = await new UserMemoryFactRepository()
    .getOne({ where: { moodEntryId: entry.id }, select: { keywords: true, themes: true } })
    .catch(() => null)
  const entryLabels =
    (
      await loadLiveLabelRefs(
        userId,
        [{ id: entry.id, reflection: entry.reflection, themes: stringsOf(fact?.themes) }],
        log,
      )
    ).get(entry.id) ?? []

  const [others, passages, observations] = await Promise.all([
    new UserLabelRepository()
      .recentLive(
        userId,
        entryLabels.map((label) => label.id),
        entry.id,
        OTHER_LABELS_FETCH,
      )
      .catch(() => []),
    loadEarlierPassages({
      userId,
      entry,
      keywords: stringsOf(fact?.keywords),
      labels: entryLabels,
      purpose: 'evidence',
      now: input.now,
      log,
    }).catch(() => []),
    loadSeenObservations(userId, locale, todayKey, log),
  ])

  const entryNames = distinct(entryLabels.map((label) => labelNameOf(label, locale)))
  const otherNames = distinct(others.filter(labelStillLive).map((label) => labelNameOf(label, locale)))
    .filter((name) => !entryNames.includes(name))
    .slice(0, OTHER_LABELS_MAX)

  return {
    labels: [...entryNames, ...otherNames],
    earlier: passages.map((passage) => ({
      when: whenWordsOf(passage.localDayKey, todayKey, locale),
      sentences: passage.sentences,
    })),
    observations,
  }
}
