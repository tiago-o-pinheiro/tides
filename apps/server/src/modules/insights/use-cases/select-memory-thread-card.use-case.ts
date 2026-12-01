import { effectiveIsPremium, PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { UserRepository } from '../../auth/repositories/user.repository'
import { UserMemoryFactRepository } from '../repositories/user-memory-fact.repository'
import { Models } from '@tides/models'
import { ThreadChoiceRepository } from '../../day-page/repositories/thread-choice.repository'
import { groupOpenThreads, readFactRow, type MemoryFactRecord } from './assemble-memory-context'

// Own fetch/eligibility window, distinct from the prompt's assembleMemoryContext
// (R-D/R-C): the card looks back further (60 days) than the woven-sentence
// context (30 days) because a thread the prompt has stopped mentioning is
// exactly the kind of thing worth a card.
export const THREAD_CARD_MIN_AGE_DAYS = 7
export const THREAD_CARD_MAX_AGE_DAYS = 60
const THREAD_CARD_FETCH_DAYS = 65
const THREAD_CARD_FETCH_LIMIT = 70
export const THREAD_CARD_LABEL_MAX_CHARS = 40

const DAY_MS = 24 * 60 * 60 * 1000

export type ThreadCardAgeBucket = 'week' | 'two-weeks' | 'weeks' | 'month'

// Distinct from, and never conflated with, memoryAgeBucket's five prompt
// buckets in assemble-memory-context.ts — this ladder belongs only to the
// thread card and spans its own 7-60 day window (spec R-C).
export const threadCardAgeBucket = (ageInDays: number): ThreadCardAgeBucket => {
  if (ageInDays <= 13) return 'week'
  if (ageInDays <= 27) return 'two-weeks'
  if (ageInDays <= 41) return 'weeks'
  return 'month'
}

// Trailing sentence punctuation only, never leading punctuation and never
// interior characters — the label is otherwise left exactly as the
// extraction wrote it (callback-card-copy.md §5: never re-cased, never
// paraphrased).
const TRAILING_PUNCTUATION_RE = /[.,;:!?]+$/

export const hygienicLabel = (rawLabel: string): string | null => {
  const trimmed = rawLabel.trim().replace(TRAILING_PUNCTUATION_RE, '').trim()
  if (trimmed.length === 0) return null
  if (trimmed.length > THREAD_CARD_LABEL_MAX_CHARS) return null
  return trimmed
}

const labelIdentity = (label: string): string => label.trim().toLowerCase()

export class SelectMemoryThreadCardUseCase {
  private readonly userRepository = new UserRepository()
  private readonly userMemoryFactRepository = new UserMemoryFactRepository()
  private readonly threadChoiceRepository = new ThreadChoiceRepository()

  execute = async (userId: string, now: Date = new Date()): Promise<Models.MemoryThreadCard | null> => {
    try {
      const user = await this.userRepository.getUnique({
        where: { id: userId },
        select: { resurfacingEnabled: true, ...PREMIUM_SELECT },
      })
      if (!user) return null
      if (!effectiveIsPremium(user)) return null
      if (user.resurfacingEnabled === false) return null

      const since = new Date(now.getTime() - THREAD_CARD_FETCH_DAYS * DAY_MS)
      const rows = await this.userMemoryFactRepository.recentForUser(
        userId,
        since,
        THREAD_CARD_FETCH_LIMIT,
      )

      const maxAgeCutoff = now.getTime() - THREAD_CARD_MAX_AGE_DAYS * DAY_MS
      const facts = rows
        .map(readFactRow)
        .filter((fact): fact is MemoryFactRecord => fact !== null)
        .filter((fact) => fact.capturedAt.getTime() >= maxAgeCutoff)

      const groups = groupOpenThreads(facts, now)
      const droppedSince = new Date(now.getTime() - Models.KEPT_THREAD_FADE_DAYS * DAY_MS)
      const claimedLabels = new Set(
        (await this.threadChoiceRepository.findRelevantLabels(userId, droppedSince)).map(labelIdentity),
      )

      for (const group of groups) {
        if (group.mostRecentAgeInDays < THREAD_CARD_MIN_AGE_DAYS) continue
        if (group.mostRecentAgeInDays > THREAD_CARD_MAX_AGE_DAYS) continue

        const label = hygienicLabel(group.label)
        if (label === null) continue
        if (claimedLabels.has(labelIdentity(label))) continue

        return {
          threadKey: group.threadKey,
          label,
          ageInDays: group.mostRecentAgeInDays,
          ageBucket: threadCardAgeBucket(group.mostRecentAgeInDays),
          sourceEntryId: group.occurrenceEntryIds[0]!,
          occurrenceEntryIds: group.occurrenceEntryIds.slice(0, 10),
        }
      }

      return null
    } catch {
      return null
    }
  }
}
