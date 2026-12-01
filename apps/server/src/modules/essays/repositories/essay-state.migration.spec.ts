import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261013120000_add_essay_state/migration.sql'),
  'utf-8',
)

describe('[add_essay_state migration.sql]', () => {
  it('Given the migration, should only add — nothing existing is dropped, renamed, retyped or touched', () => {
    expect(sql).not.toMatch(/DROP|RENAME|ALTER COLUMN|ALTER TABLE "(?!EssayState)/i)
  })

  it('Given an account deletion, should cascade to every essay state', () => {
    expect(sql).toMatch(
      /ALTER TABLE "EssayState" ADD CONSTRAINT "EssayState_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given one state per user and essay, should enforce it with a unique index', () => {
    expect(sql).toMatch(
      /CREATE UNIQUE INDEX "EssayState_userId_essayId_key" ON "EssayState"\("userId", "essayId"\)/,
    )
  })

  it('Given the pin and dismiss columns, should leave both nullable', () => {
    expect(sql).toMatch(/"pinnedAt" TIMESTAMP\(3\),/)
    expect(sql).toMatch(/"dismissedAt" TIMESTAMP\(3\),/)
  })
})

const releasedAtSql = readFileSync(
  join(
    __dirname,
    '../../../../prisma/migrations/20261013140000_add_essay_state_released_at/migration.sql',
  ),
  'utf-8',
)

describe('[add_essay_state_released_at migration.sql]', () => {
  it('Given the migration, should only add one nullable column to EssayState', () => {
    expect(releasedAtSql.trim().split('\n').filter((line) => !line.startsWith('--'))).toEqual([
      'ALTER TABLE "EssayState" ADD COLUMN "releasedAt" TIMESTAMP(3);',
    ])
    expect(releasedAtSql).not.toMatch(/DROP|RENAME|NOT NULL|ALTER COLUMN/i)
  })
})
