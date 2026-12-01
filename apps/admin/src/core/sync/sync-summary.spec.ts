import { describe, expect, it } from 'vitest'
import { compactSyncLine, needsRetry, summarizeSync, syncLine } from './sync-summary'

const now = new Date(2026, 9, 19, 14, 34)
const at = (hours: number, minutes: number) => new Date(2026, 9, 19, hours, minutes).toISOString()

const ready = (label: string, syncedAt: string | null) => ({
  label,
  syncedAt,
  status: 'ready' as const,
  unreachable: false,
})

describe('[sync summary]', () => {
  it('Given a view that mounts no query, should say nothing', () => {
    expect(summarizeSync([])).toEqual({ kind: 'idle' })
    expect(syncLine({ kind: 'idle' }, now)).toBe('')
  })

  it('Given every query ready, should describe the oldest number on screen', () => {
    const summary = summarizeSync([ready('the account list', at(14, 33)), ready('the total', at(14, 32))])
    expect(summary).toEqual({ kind: 'synced', oldest: at(14, 32) })
    expect(syncLine(summary, now)).toBe('Synced 2 min ago')
    expect(compactSyncLine(summary, now)).toBe('2 min ago')
  })

  it('Given the oldest number is an hour old or more, should give its clock time', () => {
    expect(syncLine({ kind: 'synced', oldest: at(13, 20) }, now)).toBe('Synced 13:20')
    expect(syncLine({ kind: 'synced', oldest: at(14, 34) }, now)).toBe('Synced just now')
  })

  it('Given any query still in flight, should read as syncing', () => {
    const summary = summarizeSync([
      ready('the account list', at(14, 30)),
      { label: 'the total', syncedAt: null, status: 'loading', unreachable: false },
    ])
    expect(summary.kind).toBe('syncing')
    expect(syncLine(summary, now)).toBe('Syncing')
    expect(needsRetry(summary)).toBe(false)
  })

  it('Given one query failed with data from earlier, should keep its old time and name what did not refresh', () => {
    const summary = summarizeSync([
      ready('the account total', at(14, 33)),
      { label: 'the account list', syncedAt: at(14, 2), status: 'error', unreachable: false },
    ])
    expect(summary).toEqual({ kind: 'partial', oldest: at(14, 2), failedLabels: ['the account list'] })
    expect(syncLine(summary, now)).toBe('Synced 14:02. The account list didn\'t refresh.')
    expect(needsRetry(summary)).toBe(true)
  })

  it('Given the same part failed on several pages, should name it once', () => {
    const failedPage = { label: 'the account list', syncedAt: null, status: 'error' as const, unreachable: false }
    const summary = summarizeSync([failedPage, failedPage])
    expect(syncLine(summary, now)).toBe("The account list didn't load.")
  })

  it('Given every failure is unreachable, should say the server cannot be reached', () => {
    const summary = summarizeSync([
      { label: 'the account list', syncedAt: at(14, 2), status: 'error', unreachable: true },
    ])
    expect(summary.kind).toBe('offline')
    expect(syncLine(summary, now)).toBe("Can't reach the server. Last synced 14:02.")
    expect(compactSyncLine(summary, now)).toBe("Can't reach the server")
  })
})
