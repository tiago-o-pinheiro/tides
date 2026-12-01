import { afterEach, describe, expect, it, vi } from 'vitest'
import { dailyReadingConfig, dailyReadingReaches } from './daily-reading-config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[dailyReadingConfig]', () => {
  it('Given DAILY_READING unset, should read off', () => {
    vi.stubEnv('DAILY_READING', '')
    expect(dailyReadingConfig.mode()).toBe('off')
  })

  it.each([
    ['off', 'off'],
    ['admins', 'admins'],
    ['all', 'all'],
    [' Admins ', 'admins'],
    ['ALL', 'all'],
    ['on', 'off'],
    ['1', 'off'],
    ['everyone', 'off'],
  ])('Given DAILY_READING=%j, should read %s', (raw, mode) => {
    vi.stubEnv('DAILY_READING', raw)
    expect(dailyReadingConfig.mode()).toBe(mode)
  })
})

describe('[dailyReadingReaches]', () => {
  it('Given off, should reach nobody, admins included', () => {
    vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
    expect(dailyReadingReaches('off', 'tiago@example.com')).toBe(false)
  })

  it('Given admins, should reach only an ADMIN_EMAILS account, case-insensitively', () => {
    vi.stubEnv('ADMIN_EMAILS', 'Tiago@Example.com, other@example.com')
    expect(dailyReadingReaches('admins', 'tiago@example.com')).toBe(true)
    expect(dailyReadingReaches('admins', 'OTHER@example.com ')).toBe(true)
    expect(dailyReadingReaches('admins', 'someone@example.com')).toBe(false)
    expect(dailyReadingReaches('admins', null)).toBe(false)
  })

  it('Given all, should reach every account, with or without an email', () => {
    vi.stubEnv('ADMIN_EMAILS', '')
    expect(dailyReadingReaches('all', null)).toBe(true)
    expect(dailyReadingReaches('all', 'someone@example.com')).toBe(true)
  })
})
