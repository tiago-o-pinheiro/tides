import { describe, expect, it, vi } from 'vitest'
import { ADMIN_MEMO_TTL_MS, createAdminMemo } from './admin-memo'

describe('[createAdminMemo]', () => {
  it('Given the TTL, should be sixty seconds', () => {
    expect(ADMIN_MEMO_TTL_MS).toBe(60_000)
  })

  it('Given repeated reads inside the TTL, should compute once per key', async () => {
    let now = 0
    const memo = createAdminMemo<number>(1000, () => now)
    const compute = vi.fn(async () => 42)

    await memo.get('pulse', compute)
    now = 999
    await memo.get('pulse', compute)

    expect(compute).toHaveBeenCalledTimes(1)
  })

  it('Given a read after the TTL, should compute again', async () => {
    let now = 0
    const memo = createAdminMemo<number>(1000, () => now)
    const compute = vi.fn(async () => 42)

    await memo.get('pulse', compute)
    now = 1000
    await memo.get('pulse', compute)

    expect(compute).toHaveBeenCalledTimes(2)
  })

  it('Given different params, should keep separate entries', async () => {
    const memo = createAdminMemo<string>(1000, () => 0)

    expect(await memo.get('range=7', async () => 'seven')).toBe('seven')
    expect(await memo.get('range=30', async () => 'thirty')).toBe('thirty')
    expect(await memo.get('range=7', async () => 'recomputed')).toBe('seven')
  })

  it('Given a failed computation, should not cache the failure', async () => {
    const memo = createAdminMemo<number>(1000, () => 0)

    await expect(memo.get('pulse', async () => Promise.reject(new Error('db down')))).rejects.toThrow()
    await Promise.resolve()

    expect(await memo.get('pulse', async () => 7)).toBe(7)
  })
})
