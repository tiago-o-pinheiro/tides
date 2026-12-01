import { Value } from '@sinclair/typebox/value'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { InsightItem } from '../schemas/insight.schema'
import { encodeInsightContext } from './_encode-insight-context'
import { readStoredReading } from '../../../services/ai/reading/compose-reading-body'
import { isBareVerbTitle } from './_insight-title-tripwire'

type EncodeInsightOptions = {
  localeSubstituted?: boolean
}

const encodeInsightReading = (row: PrismaInsightItem) =>
  row.cadence === 'daily' && row.source === 'ai' ? readStoredReading(row.readingJson) : null

export const encodeInsight = (
  row: PrismaInsightItem,
  options: EncodeInsightOptions = {},
): InsightItem => {
  if (isBareVerbTitle(row.title)) {
    const schemaVersion =
      row.contextJson && typeof row.contextJson === 'object' && !Array.isArray(row.contextJson)
        ? (row.contextJson as Record<string, unknown>)['schemaVersion']
        : undefined
    console.error('[insight-title-tripwire] served', {
      id: row.id,
      templateId: row.templateId,
      locale: row.locale,
      createdAt: row.createdAt,
      schemaVersion,
    })
  }

  const contextJson = encodeInsightContext(row)
  const reading = encodeInsightReading(row)
  return Value.Encode(InsightItem, {
    id: row.id,
    userId: row.userId,
    moodEntryId: row.moodEntryId ?? null,
    cadence: row.cadence,
    source: row.source,
    ...(options.localeSubstituted ? { localeSubstituted: true } : {}),
    locale: row.locale,
    title: row.title,
    body: row.body,
    ...(contextJson ? { contextJson } : {}),
    ...(reading ? { reading } : {}),
    createdAt: row.createdAt.toISOString(),
  })
}
