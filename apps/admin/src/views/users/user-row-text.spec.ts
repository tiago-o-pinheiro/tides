import { describe, expect, it } from 'vitest'
import type { DirectoryRow } from './directory'
import {
  buildText,
  checkedInLine,
  joinedLine,
  lastCheckInText,
  lastSeenText,
  recentCheckInsLine,
  rowsReportBuild,
} from './user-row-text'

const now = new Date(2026, 9, 19, 14, 32)
const threeDaysAgo = new Date(2026, 9, 16, 9, 0).toISOString()

const row: DirectoryRow = {
  id: 'u1',
  email: 'ana@example.com',
  createdAt: new Date(2026, 9, 13, 8, 0).toISOString(),
  onboardedAt: null,
  lastActiveAt: threeDaysAgo,
  lastSignedInAt: null,
  lastCheckInAt: null,
  entriesLast30d: 0,
  entryCount: 0,
  sunSign: null,
  language: 'es',
  build: null,
}

const { build: _unreported, ...rowFromAnOlderServer } = row

describe('[user row text]', () => {
  it('Given dates in the table, should read them relative to today or say none', () => {
    expect(lastCheckInText(threeDaysAgo, now)).toBe('3 days ago')
    expect(lastCheckInText(null, now)).toBe('None yet')
    expect(lastSeenText(new Date(2026, 9, 19, 8, 0).toISOString(), now)).toBe('Today')
    expect(lastSeenText(null, now)).toBe('Not seen yet')
  })

  it('Given the phone list, should write each line as a short phrase', () => {
    expect(checkedInLine(threeDaysAgo, now)).toBe('Checked in 3 days ago')
    expect(checkedInLine(null, now)).toBe('No check-in yet')
    expect(recentCheckInsLine(12)).toBe('12 in 30 days')
    expect(joinedLine(row.createdAt, now)).toBe('Joined 13 Oct')
  })

  it('Given a server that does not send build yet, should not claim phones failed to report', () => {
    expect(rowsReportBuild([rowFromAnOlderServer as unknown as DirectoryRow])).toBe(false)
    expect(rowsReportBuild([row])).toBe(true)
  })

  it('Given a build or none, should show the version or that it was not reported', () => {
    expect(buildText({ ...row, build: '1.1.2' })).toBe('1.1.2')
    expect(buildText({ ...row, build: null })).toBe('Not reported')
  })
})
