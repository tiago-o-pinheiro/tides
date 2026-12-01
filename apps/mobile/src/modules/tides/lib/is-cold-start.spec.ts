import { describe, expect, it } from 'vitest'
import {
  MATURITY_PROXY_DAYS,
  MATURITY_PROXY_ENTRIES,
  accountAgeDays,
  isColdStart,
} from './is-cold-start'

describe('[isColdStart]', () => {
  it('Given a real pattern is present, should never be cold-start', () => {
    expect(
      isColdStart({ patternPresent: true, accountAgeDays: 0, cachedEntryCount: 0 }),
    ).toBe(false)
  })

  it('Given a brand-new account with no entries, should be cold-start', () => {
    expect(
      isColdStart({ patternPresent: false, accountAgeDays: 0, cachedEntryCount: 0 }),
    ).toBe(true)
  })

  it('Given an old account but few entries, should still be cold-start', () => {
    expect(
      isColdStart({
        patternPresent: false,
        accountAgeDays: MATURITY_PROXY_DAYS + 10,
        cachedEntryCount: MATURITY_PROXY_ENTRIES - 1,
      }),
    ).toBe(true)
  })

  it('Given many entries but a young account, should still be cold-start', () => {
    expect(
      isColdStart({
        patternPresent: false,
        accountAgeDays: MATURITY_PROXY_DAYS - 1,
        cachedEntryCount: MATURITY_PROXY_ENTRIES + 10,
      }),
    ).toBe(true)
  })

  it('Given both thresholds cleared and no pattern, should be mature (not cold-start)', () => {
    expect(
      isColdStart({
        patternPresent: false,
        accountAgeDays: MATURITY_PROXY_DAYS,
        cachedEntryCount: MATURITY_PROXY_ENTRIES,
      }),
    ).toBe(false)
  })
})

describe('[accountAgeDays]', () => {
  it('Given a createdAt exactly 10 days before now, should return 10', () => {
    const now = new Date('2026-07-13T12:00:00.000Z')
    const createdAt = new Date('2026-07-03T12:00:00.000Z').toISOString()
    expect(accountAgeDays(createdAt, now)).toBeCloseTo(10)
  })

  it('Given an invalid createdAt string, should return 0', () => {
    const now = new Date('2026-07-13T12:00:00.000Z')
    expect(accountAgeDays('not-a-date', now)).toBe(0)
  })

  it('Given a createdAt after now (clock skew), should clamp to 0', () => {
    const now = new Date('2026-07-13T12:00:00.000Z')
    const createdAt = new Date('2026-07-14T12:00:00.000Z').toISOString()
    expect(accountAgeDays(createdAt, now)).toBe(0)
  })
})
