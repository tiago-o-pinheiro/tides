import { FormatRegistry } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import {
  DayExtras,
  KEPT_THREAD_FADE_DAYS,
  PostReplyInput,
  REPLY_TEXT_MAX_LENGTH,
  REPLY_TURNS_MAX,
} from './day-page'
import { InsightItem } from './insight-item'
import { CreateMoodEntryInput, MoodEntry, UpdateMoodEntryInput } from './mood-entry'

FormatRegistry.Set('date-time', (value) => !Number.isNaN(Date.parse(value)))

const oldCreatePayload = {
  intensity: 3,
  descriptor: 'sereno',
  reflection: 'hoy',
  capturedAt: '2026-10-21T09:00:00.000Z',
  moonPhase: null,
}

describe('[day-page constants]', () => {
  it('Given the plan, should hold two turns of 1,000 characters and a 14-day fade', () => {
    expect(REPLY_TURNS_MAX).toBe(2)
    expect(REPLY_TEXT_MAX_LENGTH).toBe(1000)
    expect(KEPT_THREAD_FADE_DAYS).toBe(14)
  })
})

describe('[CreateMoodEntryInput resumesThreadId]', () => {
  it('Given a payload from a build that never sends it, should still validate', () => {
    expect(Value.Check(CreateMoodEntryInput, oldCreatePayload)).toBe(true)
  })

  it('Given the new build sending it, should validate', () => {
    expect(Value.Check(CreateMoodEntryInput, { ...oldCreatePayload, resumesThreadId: 'thread-1' })).toBe(true)
  })

  it('Given an old patch payload, should still validate', () => {
    expect(Value.Check(UpdateMoodEntryInput, { reflection: 'hoy', intensity: 2 })).toBe(true)
  })
})

describe('[PostReplyInput]', () => {
  it('Given text past the cap, should not validate', () => {
    const base = { clientTurnId: 'turn-0001' }
    expect(Value.Check(PostReplyInput, { ...base, text: 'a'.repeat(REPLY_TEXT_MAX_LENGTH) })).toBe(true)
    expect(Value.Check(PostReplyInput, { ...base, text: 'a'.repeat(REPLY_TEXT_MAX_LENGTH + 1) })).toBe(false)
  })
})

describe('[DayExtras]', () => {
  it('Given an empty day, should validate', () => {
    expect(
      Value.Check(DayExtras, { labels: [], thread: null, replies: [], canReply: false, support: false }),
    ).toBe(true)
  })
})

describe('[shipped response schemas]', () => {
  it.each([
    ['MoodEntry', MoodEntry],
    ['InsightItem', InsightItem],
  ])('Given %s, should carry none of the day-page fields', (_name, schema) => {
    const keys = Object.keys(schema.properties)
    for (const added of ['labels', 'thread', 'replies', 'canReply', 'resumesThreadId']) {
      expect(keys).not.toContain(added)
    }
  })
})
