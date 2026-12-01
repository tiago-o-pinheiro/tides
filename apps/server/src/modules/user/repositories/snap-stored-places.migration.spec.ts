import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { OUTBOUND_COORD_GRID_DEG, snapToGrid } from '@tides/models'

const sql = readFileSync(
  join(__dirname, '../../../../prisma/migrations/20261010180000_snap_stored_places_to_grid/migration.sql'),
  'utf-8',
)

const statements = sql
  .split(';')
  .map((statement) => statement.replace(/^--.*$/gm, '').trim())
  .filter((statement) => statement.length > 0)

const columnsAssigned = (statement: string): string[] =>
  [...statement.matchAll(/^\s*(?:SET\s+)?"(\w+)"\s*=/gm)].map((match) => match[1] as string)

describe('[snap_stored_places_to_grid migration.sql]', () => {
  it('Given the migration, should update only the stored places, never the birth place', () => {
    expect(statements).toHaveLength(2)
    expect(statements[0]).toMatch(/^UPDATE "User"/)
    expect(columnsAssigned(statements[0] as string)).toEqual(['locationLat', 'locationLng'])
    expect(statements[1]).toMatch(/^UPDATE "MoodEntry"/)
    expect(columnsAssigned(statements[1] as string)).toEqual(['placeLat', 'placeLng'])
    expect(sql.replace(/^--.*$/gm, '')).not.toMatch(/birthPlace/)
  })

  it('Given the migration, should never drop, rename or retype anything', () => {
    expect(sql.replace(/^--.*$/gm, '')).not.toMatch(/DROP|RENAME|ALTER|DELETE|TRUNCATE/i)
  })

  it('Given the SQL grid, should be the shared outbound grid', () => {
    expect(OUTBOUND_COORD_GRID_DEG).toBe(0.03)
    for (const statement of statements) {
      expect(statement).toContain(`/ ${OUTBOUND_COORD_GRID_DEG}) * ${OUTBOUND_COORD_GRID_DEG}`)
    }
  })

  it('Given a re-run, should skip rows already on the grid so it is idempotent', () => {
    for (const statement of statements) {
      expect(statement).toMatch(/WHERE "\w+" IS DISTINCT FROM ROUND\(/)
    }
  })

  it('Given the fixture rows run through real Postgres, should land where snapToGrid puts them', () => {
    const fromPostgres: Array<[number, number]> = [
      [41.387412, 41.4],
      [2.168612, 2.16],
      [-23.55049, -23.55],
      [-46.63331, -46.62],
      [60.1699, 60.18],
      [24.9384, 24.93],
      [41.356312, 41.37],
      [2.074891, 2.07],
      [0.001, 0],
    ]

    for (const [before, after] of fromPostgres) {
      expect(snapToGrid(before)).toBe(after)
      expect(snapToGrid(after)).toBe(after)
    }
  })
})
