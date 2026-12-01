import { describe, expect, it } from 'vitest'
import {
  ADMISSION_ATTEMPTS,
  ADMISSION_LOCKS_PER_ATTEMPT,
  LEASE_TTL_SECONDS,
  LOCK_TIMEOUT_MS,
  PROVIDER_TIMEOUT_MS,
  SETTLEMENT_LOCKS_PER_ATTEMPT,
  SETTLEMENT_RETRY_DELAYS_MS,
} from './lease'

describe('[lease timing]', () => {
  it('Given the worst case from admission to a committed settlement, should stay inside the lease time to live', () => {
    const admissionWorstMs = ADMISSION_ATTEMPTS * ADMISSION_LOCKS_PER_ATTEMPT * LOCK_TIMEOUT_MS
    const settlementAttempts = SETTLEMENT_RETRY_DELAYS_MS.length + 1
    const settlementWorstMs =
      settlementAttempts * SETTLEMENT_LOCKS_PER_ATTEMPT * LOCK_TIMEOUT_MS +
      SETTLEMENT_RETRY_DELAYS_MS.reduce((sum, delay) => sum + delay, 0)
    const worstMs = admissionWorstMs + PROVIDER_TIMEOUT_MS + settlementWorstMs

    expect(LEASE_TTL_SECONDS * 1000).toBeGreaterThan(worstMs)
    expect(LEASE_TTL_SECONDS).toBe(600)
  })

  it('Given the retries, should back off at about a quarter second, one second and three seconds', () => {
    expect(SETTLEMENT_RETRY_DELAYS_MS).toEqual([250, 1000, 3000])
  })
})
