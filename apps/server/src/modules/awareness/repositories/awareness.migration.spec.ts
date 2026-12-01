import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261017120000_add_awareness_hypotheses/migration.sql'),
  'utf-8',
)

const schema = readFileSync(join(__dirname, '../../../../prisma/schema.prisma'), 'utf-8')

const modelBlock = (name: string): string => {
  const start = schema.indexOf(`model ${name} {`)
  return schema.slice(start, schema.indexOf('\n}', start))
}

describe('[add_awareness_hypotheses migration.sql]', () => {
  it('Given the migration, should only add — nothing existing is dropped, renamed or retyped', () => {
    expect(sql).not.toMatch(/DROP|RENAME|ALTER COLUMN/i)
    expect(sql).not.toMatch(/"MoodEntry"/)
  })

  it('Given the migration, should touch an existing table only to point a foreign key at User', () => {
    const alters = [...sql.matchAll(/ALTER TABLE "(\w+)"/g)].map((match) => match[1])
    expect(alters.every((table) => table?.startsWith('Awareness'))).toBe(true)
    expect(sql).not.toMatch(/ALTER TABLE "User"/)
  })

  it('Given an account deletion, should cascade to hypotheses, evidence and claims', () => {
    for (const table of ['AwarenessHypothesis', 'AwarenessEvidence', 'AwarenessClaim']) {
      expect(sql).toMatch(
        new RegExp(
          `ALTER TABLE "${table}" ADD CONSTRAINT "${table}_userId_fkey" FOREIGN KEY \\("userId"\\) REFERENCES "User"\\("id"\\) ON DELETE CASCADE`,
        ),
      )
    }
  })

  it('Given a deleted hypothesis, should cascade to its evidence', () => {
    expect(sql).toMatch(
      /ALTER TABLE "AwarenessEvidence" ADD CONSTRAINT "AwarenessEvidence_hypothesisId_fkey" FOREIGN KEY \("hypothesisId"\) REFERENCES "AwarenessHypothesis"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given one record per user and one weight per evidence id, should enforce both with unique indexes', () => {
    expect(sql).toMatch(
      /CREATE UNIQUE INDEX "AwarenessHypothesis_userId_recordId_key" ON "AwarenessHypothesis"\("userId", "recordId"\)/,
    )
    expect(sql).toMatch(
      /CREATE UNIQUE INDEX "AwarenessEvidence_hypothesisId_evidenceId_key" ON "AwarenessEvidence"\("hypothesisId", "evidenceId"\)/,
    )
  })
})

describe('[Awareness schema.prisma]', () => {
  it.each(['AwarenessHypothesis', 'AwarenessEvidence', 'AwarenessClaim'])(
    'Given %s, should declare onDelete: Cascade on its User relation',
    (name) => {
      expect(modelBlock(name)).toMatch(
        /user\s+User\s+@relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/,
      )
    },
  )

  it('Given an evidence row, should declare onDelete: Cascade on its hypothesis relation', () => {
    expect(modelBlock('AwarenessEvidence')).toMatch(
      /hypothesis\s+AwarenessHypothesis\s+@relation\(fields: \[hypothesisId\], references: \[id\], onDelete: Cascade\)/,
    )
  })

  it('Given the User model, should carry the three back-relations', () => {
    const user = modelBlock('User')
    expect(user).toMatch(/awarenessHypotheses\s+AwarenessHypothesis\[\]/)
    expect(user).toMatch(/awarenessEvidence\s+AwarenessEvidence\[\]/)
    expect(user).toMatch(/awarenessClaims\s+AwarenessClaim\[\]/)
  })
})

const stateSql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261018120000_add_awareness_state/migration.sql'),
  'utf-8',
)

describe('[add_awareness_state migration.sql]', () => {
  it('Given the migration, should only create the table and point its foreign key at User', () => {
    expect(stateSql).not.toMatch(/DROP|RENAME|ALTER COLUMN/i)
    expect(stateSql).toMatch(/CREATE TABLE "AwarenessState"/)
    const alters = [...stateSql.matchAll(/ALTER TABLE "(\w+)"/g)].map((match) => match[1])
    expect(alters).toEqual(['AwarenessState'])
  })

  it('Given an account deletion, should cascade to the state row', () => {
    expect(stateSql).toMatch(
      /ALTER TABLE "AwarenessState" ADD CONSTRAINT "AwarenessState_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given one state per user, should key the table on userId', () => {
    expect(stateSql).toMatch(/CONSTRAINT "AwarenessState_pkey" PRIMARY KEY \("userId"\)/)
  })

  it('Given the schema, should declare the cascade and the User back-relation', () => {
    expect(modelBlock('AwarenessState')).toMatch(
      /user\s+User\s+@relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/,
    )
    expect(modelBlock('User')).toMatch(/awarenessState\s+AwarenessState\?/)
  })
})

const opportunitySql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261018180000_add_awareness_opportunity/migration.sql'),
  'utf-8',
)

describe('[add_awareness_opportunity migration.sql]', () => {
  it('Given the migration, should only add — nothing is dropped, renamed or retyped', () => {
    expect(opportunitySql).not.toMatch(/DROP|RENAME|ALTER COLUMN/i)
  })

  it('Given the migration, should not touch the User table', () => {
    expect(opportunitySql).not.toMatch(/ALTER TABLE "User"/)
  })

  it('Given an account deletion, should cascade to the opportunity rows', () => {
    expect(opportunitySql).toMatch(
      /ALTER TABLE "AwarenessOpportunity" ADD CONSTRAINT "AwarenessOpportunity_userId_fkey" FOREIGN KEY \("userId"\) REFERENCES "User"\("id"\) ON DELETE CASCADE/,
    )
  })

  it('Given one show per key, type and day, should enforce it with a unique index', () => {
    expect(opportunitySql).toMatch(
      /CREATE UNIQUE INDEX "AwarenessOpportunity_userId_type_key_localDay_key" ON "AwarenessOpportunity"\("userId", "type", "key", "localDay"\)/,
    )
  })

  it('Given the schema, should declare the cascade and the back-relation', () => {
    expect(modelBlock('AwarenessOpportunity')).toMatch(
      /user\s+User\s+@relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/,
    )
    expect(modelBlock('User')).toMatch(/awarenessOpportunities\s+AwarenessOpportunity\[\]/)
  })
})

const consentSql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261018200000_add_awareness_consent/migration.sql'),
  'utf-8',
)

const CONSENT_COLUMNS = [
  'awarenessConsentGrantedAt',
  'awarenessConsentVersion',
  'awarenessConsentLocale',
  'awarenessConsentWithdrawnAt',
] as const

describe('[add_awareness_consent migration.sql]', () => {
  it('Given the migration, should add the four nullable consent columns and drop nothing', () => {
    expect(consentSql).not.toMatch(/DROP|RENAME|ALTER COLUMN/i)
    for (const column of CONSENT_COLUMNS) {
      expect(consentSql).toMatch(new RegExp(`ADD COLUMN\\s+"${column}" (TIMESTAMP\\(3\\)|TEXT)(,|;)`))
    }
  })

  it('Given the schema, should declare the consent, intro and Terms columns nullable and index only the decline instant', () => {
    const user = modelBlock('User')
    const columns = [...CONSENT_COLUMNS, 'awarenessIntroShownAt', 'termsAcceptedVersion', 'termsAcceptedAt', 'termsDeclinedAt']
    for (const column of columns) expect(user).toMatch(new RegExp(`${column}\\s+(DateTime|String)\\?`))
    expect(user).toMatch(/@@index\(\[termsDeclinedAt\]\)/)
    expect(user).not.toMatch(/@@index\(\[awarenessConsentWithdrawnAt\]\)/)
    expect(consentSql).toMatch(/CREATE INDEX "User_termsDeclinedAt_idx" ON "User"\("termsDeclinedAt"\)/)
    expect(consentSql).not.toMatch(/awarenessConsentWithdrawnAt_idx/)
  })

  it('Given the schema, should keep neither the old switch nor its timestamp', () => {
    expect(modelBlock('User')).not.toMatch(/awarenessEnabled|awarenessDisabledAt/)
  })
})

describe('[awareness migrations] no default consent', () => {
  const folders = readdirSync(join(__dirname, '../../../../prisma/migrations')).filter((name) => /awareness/i.test(name))

  it('Given the awareness migrations, should find all of them', () => {
    expect(folders).toEqual(
      expect.arrayContaining([
        '20261017120000_add_awareness_hypotheses',
        '20261018120000_add_awareness_state',
        '20261018180000_add_awareness_opportunity',
        '20261018200000_add_awareness_consent',
      ]),
    )
  })

  it.each(folders)('Given %s, should contain no DEFAULT true and no awarenessEnabled column', (folder) => {
    const sql = readFileSync(join(__dirname, '../../../../prisma/migrations', folder, 'migration.sql'), 'utf-8')

    expect(sql).not.toMatch(/DEFAULT\s+true/i)
    expect(sql).not.toMatch(/awarenessEnabled/)
  })
})
