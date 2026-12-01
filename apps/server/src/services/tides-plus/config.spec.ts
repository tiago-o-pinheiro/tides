import { afterEach, describe, it, expect, vi } from 'vitest'
import { tidesPlusConfig } from './config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[tidesPlusConfig.paywallEnabled]', () => {
  it('Given both env vars unset, should default to true (paywall on)', () => {
    expect(tidesPlusConfig.paywallEnabled()).toBe(true)
  })

  it('Given TIDES_PLUS_PAYWALL_ENABLED=true and freeWhileSmall on, should return false', () => {
    vi.stubEnv('TIDES_PLUS_PAYWALL_ENABLED', 'true')
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    expect(tidesPlusConfig.paywallEnabled()).toBe(false)
  })

  it('Given freeWhileSmall on and TIDES_PLUS_PAYWALL_ENABLED unset, should still return false', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    expect(tidesPlusConfig.paywallEnabled()).toBe(false)
  })

  it('Given freeWhileSmall off and TIDES_PLUS_PAYWALL_ENABLED=false, should return false', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'false')
    vi.stubEnv('TIDES_PLUS_PAYWALL_ENABLED', 'false')
    expect(tidesPlusConfig.paywallEnabled()).toBe(false)
  })

  it('Given freeWhileSmall off and TIDES_PLUS_PAYWALL_ENABLED unset, should return true', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'false')
    expect(tidesPlusConfig.paywallEnabled()).toBe(true)
  })
})
