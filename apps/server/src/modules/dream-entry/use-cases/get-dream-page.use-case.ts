import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { shiftDayKey } from '@tides/astro'
import { DomainError } from '../../../core/errors/domain-error'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import {
  MoodEntryRepository,
  MoodEntryInclude,
} from '../../mood-entry/repositories/mood-entry.repository'
import { diaryCards } from '../../diary/use-cases/diary-cards'
import type { MoodEntryRow } from '../../insights/use-cases/_mindset-prompt'
import { dreamLabels } from './_dream-labels'
import { encodeDreamEntry } from './_encode-dream-entry'
import { dreamTextHash } from './_dream-memory-gates'

export const dreamNotFound = (): DomainError =>
  new DomainError({ code: 'NOT_FOUND', message: 'Dream not found.', statusCode: 404 })

export class GetDreamPageUseCase {
  execute = async (userId: string, id: string, locale?: string): Promise<Models.DreamPage> => {
    const dream = await new DreamEntryRepository().getUnique({ where: { id } })
    if (!dream || dream.userId !== userId) throw dreamNotFound()
    const beforeKey = shiftDayKey(dream.localDayKey, -1)
    const [entries, labels] = await Promise.all([
      new MoodEntryRepository().getMany({
        where: { userId, localDayKey: { in: [beforeKey, dream.localDayKey] } },
        include: MoodEntryInclude,
        take: 2,
      }),
      dreamLabels(userId, [id]),
    ])
    const cards = await diaryCards(userId, entries as unknown as MoodEntryRow[], locale)
    const link = (key: string): Models.DiaryDayLink | null => {
      const entry = entries.find((entry) => entry.localDayKey === key)
      return entry
        ? {
            moodEntryId: entry.id,
            localDayKey: key,
            capturedAt: entry.capturedAt.toISOString(),
            moodSlot: entry.moodSlot,
            descriptor: entry.descriptor,
            intensity: entry.intensity,
            title: cards.get(entry.id)?.title ?? null,
          }
        : null
    }
    return Value.Encode(Models.DreamPage, {
      dream: encodeDreamEntry(dream),
      labels: dream.safetyFlag === true ? [] : (labels.get(id) ?? []),
      support: dream.safetyFlag === true,
      extractionState:
        dream.safetyFlag === true
          ? 'blocked'
          : dream.labelledTextHash === dreamTextHash(dream.text)
            ? 'done'
            : 'unavailable',
      before: link(beforeKey),
      after: link(dream.localDayKey),
    })
  }
}
