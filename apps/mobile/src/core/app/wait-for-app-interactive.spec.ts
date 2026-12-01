import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { waitForAppInteractive } from './wait-for-app-interactive'

describe('[waitForAppInteractive]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given it is called, should not resolve on the same tick', async () => {
    let resolved = false
    void waitForAppInteractive().then(() => {
      resolved = true
    })

    await vi.advanceTimersByTimeAsync(0)

    expect(resolved).toBe(false)
  })

  it('Given just under the cooldown has elapsed, should still not have resolved', async () => {
    let resolved = false
    void waitForAppInteractive().then(() => {
      resolved = true
    })

    await vi.advanceTimersByTimeAsync(1499)

    expect(resolved).toBe(false)
  })

  it('Given the cooldown has fully elapsed, should resolve', async () => {
    let resolved = false
    void waitForAppInteractive().then(() => {
      resolved = true
    })

    await vi.advanceTimersByTimeAsync(1500)

    expect(resolved).toBe(true)
  })
})
