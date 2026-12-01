import { describe, expect, it, vi } from 'vitest'

type ScryptCallback = (error: Error | null, derived: Buffer) => void

const pendingDerivations: ScryptCallback[] = []
let peakConcurrentDerivations = 0
let liveDerivations = 0

vi.mock('node:crypto', async () => {
  const actual = await vi.importActual<typeof import('node:crypto')>('node:crypto')
  return {
    ...actual,
    scrypt: (
      _password: string,
      _salt: Buffer,
      keyLength: number,
      _options: unknown,
      callback: ScryptCallback,
    ) => {
      liveDerivations += 1
      peakConcurrentDerivations = Math.max(peakConcurrentDerivations, liveDerivations)
      pendingDerivations.push((error, derived) => {
        liveDerivations -= 1
        callback(error, derived)
      })
      void keyLength
    },
  }
})

const { hashPassword } = await import('./password')

const flush = async (): Promise<void> => {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

const settleOne = async (): Promise<void> => {
  const next = pendingDerivations.shift()
  next?.(null, Buffer.alloc(32, 7))
  await flush()
}

describe('[password] derivation bound', () => {
  it('Given six concurrent hashes, should never run more than two derivations at once and should still resolve all six', async () => {
    const hashes = Array.from({ length: 6 }, (_, index) => hashPassword(`password-${index}`))
    await flush()

    expect(pendingDerivations).toHaveLength(2)
    expect(peakConcurrentDerivations).toBe(2)

    while (pendingDerivations.length > 0) {
      expect(pendingDerivations.length).toBeLessThanOrEqual(2)
      await settleOne()
    }

    await expect(Promise.all(hashes)).resolves.toHaveLength(6)
    expect(peakConcurrentDerivations).toBe(2)
  })
})
