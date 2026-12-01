import { Type } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import { DreamLabelMentionRepository } from '../repositories/dream-label-mention.repository'
import { dreamNotFound } from './get-dream-page.use-case'
import { dreamLabels } from './_dream-labels'

export class SetDreamLabelRemovedUseCase {
  execute = async (
    userId: string,
    id: string,
    labelId: string,
    removed: boolean,
  ): Promise<Models.EntryLabel[]> => {
    const dream = await new DreamEntryRepository().getUnique({ where: { id } })
    if (!dream || dream.userId !== userId) throw dreamNotFound()
    if (!(await new DreamLabelMentionRepository().setRemoved(userId, id, labelId, removed)))
      throw dreamNotFound()
    return Value.Encode(
      Type.Array(Models.EntryLabel),
      (await dreamLabels(userId, [id])).get(id) ?? [],
    )
  }
}
