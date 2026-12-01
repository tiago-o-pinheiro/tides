import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(
    __dirname,
    '../../../../prisma/migrations/20260819104400_add_user_memory_fact/migration.sql',
  ),
  'utf-8',
)

describe('[UserMemoryFact migration.sql]', () => {
  it('Given the shipped migration SQL, should declare ON DELETE CASCADE on the userId foreign key', () => {
    expect(sql).toMatch(
      /ALTER TABLE "UserMemoryFact" ADD CONSTRAINT "UserMemoryFact_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given the shipped migration SQL, should declare ON DELETE CASCADE on the moodEntryId foreign key', () => {
    expect(sql).toMatch(
      /ALTER TABLE "UserMemoryFact" ADD CONSTRAINT "UserMemoryFact_moodEntryId_fkey" FOREIGN KEY \("moodEntryId"\) REFERENCES "MoodEntry"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given the shipped migration SQL, should declare a unique index on moodEntryId', () => {
    expect(sql).toMatch(
      /CREATE UNIQUE INDEX "UserMemoryFact_moodEntryId_key" ON "UserMemoryFact"\("moodEntryId"\)/,
    )
  })
})
