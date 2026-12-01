import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(
    __dirname,
    '../../../../prisma/migrations/20260819124021_add_user_reflection_lens/migration.sql',
  ),
  'utf-8',
)

describe('[User.reflectionLens migration.sql]', () => {
  it('Given the shipped migration SQL, should add a NOT NULL column defaulting to gestalt', () => {
    expect(sql).toMatch(
      /ALTER TABLE "User" ADD COLUMN\s+"reflectionLens" TEXT NOT NULL DEFAULT 'gestalt'/,
    )
  })
})
