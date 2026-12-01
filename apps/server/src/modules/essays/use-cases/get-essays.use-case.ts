import { createHash } from 'node:crypto'
import type { EssayLocale } from '@tides/models'
import { getEssayCatalog } from '../adapters/essay-catalog'
import type { GetEssaysResponse } from '../schemas/essays.schema'

export type GetEssaysResult =
  | { notModified: true; etag: string }
  | { notModified: false; etag: string; payload: GetEssaysResponse }

export class GetEssaysUseCase {
  execute = async (locale: EssayLocale, ifNoneMatch?: string): Promise<GetEssaysResult> => {
    const payload: GetEssaysResponse = { essays: getEssayCatalog().byLocale[locale] }
    const etag = `"${createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 32)}"`
    const matches = (ifNoneMatch ?? '')
      .split(',')
      .map((candidate) => candidate.trim().replace(/^W\//, ''))
      .includes(etag)
    return matches ? { notModified: true, etag } : { notModified: false, etag, payload }
  }
}
