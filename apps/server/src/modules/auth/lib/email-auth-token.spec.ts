import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const getOneMock = vi.fn()
const deleteManyMock = vi.fn(async () => ({ count: 0 }))
const txDeleteManyMock = vi.fn(async () => ({ count: 0 }))
const txCreateMock = vi.fn(async (_args: { data: Record<string, string> }) => ({}))

vi.mock('../repositories/email-auth-token.repository', () => ({
  EmailAuthTokenRepository: class {
    getOne = getOneMock
    deleteMany = deleteManyMock
    transaction = async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        emailAuthToken: {
          deleteMany: txDeleteManyMock,
          create: txCreateMock,
        },
      })
  },
}))

const {
  EMAIL_AUTH_CODE_TTL_MS,
  EMAIL_AUTH_MAX_ATTEMPTS,
  EMAIL_AUTH_MAX_PASSWORD_ATTEMPTS,
  EMAIL_AUTH_RESEND_INTERVAL_MS,
  EMAIL_AUTH_TOKEN_RETENTION_MS,
  consumeEmailAuthToken,
  generateEmailAuthCode,
  hashEmailAuthCode,
  isEmailAuthSendThrottled,
  issueEmailAuthCode,
  EMAIL_AUTH_NOTICE_PURPOSE,
  claimEmailNoticeSend,
  matchEmailAuthCode,
  purgeExpiredEmailAuthTokens,
  redeemEmailAuthCode,
  spendCandidatePasswordAttempt,
} = await import('./email-auth-token')

const NOW = new Date('2026-09-15T12:00:00.000Z')

const bumped = (
  token: Record<string, unknown> | null,
  data: Record<string, unknown>,
  field: 'attempts' | 'passwordAttempts',
): number => {
  const increment = (data[field] as { increment?: number } | undefined)?.increment
  const current = (token?.[field] as number) ?? 0
  return typeof increment === 'number' ? current + increment : current
}

const buildTx = (token: Record<string, unknown> | null) => {
  const findFirst = vi.fn(async () => token)
  const update = vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
    ...token,
    ...data,
    attempts: bumped(token, data, 'attempts'),
    passwordAttempts: bumped(token, data, 'passwordAttempts'),
  }))
  const deleteMany = vi.fn(async () => ({ count: token ? 1 : 0 }))
  const deleteOne = vi.fn(async () => token)
  return {
    tx: {
      emailAuthToken: { findFirst, update, deleteMany, delete: deleteOne },
    } as never,
    findFirst,
    update,
    deleteMany,
    deleteOne,
  }
}

const liveToken = (overrides: Record<string, unknown> = {}) => {
  const id = 'token-1'
  return {
    id,
    userId: 'user-1',
    purpose: 'verify',
    codeHash: hashEmailAuthCode(id, '048173'),
    candidatePasswordHash: null,
    attempts: 0,
    passwordAttempts: 0,
    expiresAt: new Date(NOW.getTime() + EMAIL_AUTH_CODE_TTL_MS),
    createdAt: NOW,
    ...overrides,
  }
}

describe('[generateEmailAuthCode]', () => {
  it('Given any draw, should produce exactly six digits, leading zeros kept', () => {
    for (let index = 0; index < 500; index += 1) {
      expect(generateEmailAuthCode()).toMatch(/^\d{6}$/)
    }
  })
})

describe('[hashEmailAuthCode]', () => {
  it('Given the same code under two different tokens, should produce different digests', () => {
    expect(hashEmailAuthCode('token-a', '048173')).not.toBe(hashEmailAuthCode('token-b', '048173'))
  })

  it('Given a digest, should never contain the code it came from', () => {
    expect(hashEmailAuthCode('token-a', '048173')).not.toContain('048173')
  })

  // Without the key, a leaked backup is one million candidates solved in
  // milliseconds — the token id is in the same row as the digest it salts.
  describe('the pepper is the key, not decoration', () => {
    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('Given two different peppers, should produce different digests for the same token and code', () => {
      vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', 'a'.repeat(32))
      const underFirst = hashEmailAuthCode('token-a', '048173')

      vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', 'b'.repeat(32))
      const underSecond = hashEmailAuthCode('token-a', '048173')

      expect(underSecond).not.toBe(underFirst)
    })

    it('Given a digest written under another pepper, should no longer match', async () => {
      vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', 'a'.repeat(32))
      const { tx } = buildTx({
        ...liveToken(),
        codeHash: hashEmailAuthCode('token-1', '048173'),
      })

      vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', 'b'.repeat(32))

      await expect(
        matchEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW),
      ).resolves.toBeNull()
    })
  })
})

describe('[issueEmailAuthCode]', () => {
  beforeEach(() => {
    getOneMock.mockReset().mockResolvedValue(null)
    deleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txCreateMock.mockReset().mockResolvedValue({})
  })

  it('Given no recent send, should delete every earlier token for that pair before writing the new one', async () => {
    const code = await issueEmailAuthCode('user-1', 'verify')

    expect(code).toMatch(/^\d{6}$/)
    expect(txDeleteManyMock).toHaveBeenCalledWith({
      where: { userId: 'user-1', purpose: 'verify' },
    })
    expect(txDeleteManyMock.mock.invocationCallOrder[0]).toBeLessThan(
      txCreateMock.mock.invocationCallOrder[0] ?? 0,
    )
  })

  it('Given a new token, should store only the salted digest of the code', async () => {
    const code = await issueEmailAuthCode('user-1', 'verify')

    const { data } = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, string> }
    expect(data.codeHash).toBe(hashEmailAuthCode(data.id as string, code as string))
    expect(JSON.stringify(data)).not.toContain(code)
  })

  it('Given a send inside the five-minute window, should issue nothing at all', async () => {
    getOneMock.mockResolvedValue({ id: 'recent' })

    await expect(issueEmailAuthCode('user-1', 'verify')).resolves.toBeNull()

    expect(txCreateMock).not.toHaveBeenCalled()
    expect(txDeleteManyMock).not.toHaveBeenCalled()
  })

  it('Given the throttle check, should key on the address and purpose rather than the caller', async () => {
    await isEmailAuthSendThrottled('user-1', 'reset', NOW)

    expect(getOneMock).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        purpose: 'reset',
        createdAt: { gt: new Date(NOW.getTime() - EMAIL_AUTH_RESEND_INTERVAL_MS) },
      },
    })
  })
})

describe('[redeemEmailAuthCode]', () => {
  it('Given the right code on a live token, should accept it and delete the token', async () => {
    const { tx, deleteMany } = buildTx(liveToken())

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)).resolves.toBe(true)

    expect(deleteMany).toHaveBeenCalledWith({ where: { id: 'token-1' } })
  })

  it('Given the right code, should not spend a guess — only a wrong one costs an attempt', async () => {
    const { tx, update } = buildTx(liveToken())

    await redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)

    expect(update).not.toHaveBeenCalled()
  })

  it('Given a wrong code, should refuse it and spend the attempt', async () => {
    const { tx, update } = buildTx(liveToken())

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '000000', NOW)).resolves.toBe(false)

    expect(update).toHaveBeenCalledWith({
      where: { id: 'token-1' },
      data: { attempts: { increment: 1 } },
    })
  })

  it('Given the wrong code on the last allowed guess, should delete the token there and then', async () => {
    const { tx, deleteOne } = buildTx(liveToken({ attempts: EMAIL_AUTH_MAX_ATTEMPTS - 1 }))

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '000000', NOW)).resolves.toBe(false)

    expect(deleteOne).toHaveBeenCalledWith({ where: { id: 'token-1' } })
  })

  it('Given the attempt cap is already spent, should refuse even the right code and delete the token', async () => {
    const { tx, update, deleteOne } = buildTx(liveToken({ attempts: EMAIL_AUTH_MAX_ATTEMPTS }))

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)).resolves.toBe(false)

    expect(update).not.toHaveBeenCalled()
    expect(deleteOne).toHaveBeenCalledWith({ where: { id: 'token-1' } })
  })

  it('Given the fifth attempt, should still compare — the cap is five tries, not four', async () => {
    const { tx } = buildTx(liveToken({ attempts: EMAIL_AUTH_MAX_ATTEMPTS - 1 }))

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)).resolves.toBe(true)
  })

  it('Given an expired token, should refuse the right code without spending an attempt', async () => {
    const { tx, update } = buildTx(
      liveToken({ expiresAt: new Date(NOW.getTime() - 1000) }),
    )

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)).resolves.toBe(false)

    expect(update).not.toHaveBeenCalled()
  })

  it('Given a token exactly at its expiry instant, should refuse it', async () => {
    const { tx } = buildTx(liveToken({ expiresAt: NOW }))

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)).resolves.toBe(false)
  })

  it('Given no token at all, should refuse — a used code was deleted and cannot be replayed', async () => {
    const { tx, findFirst } = buildTx(null)

    await expect(redeemEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)).resolves.toBe(false)

    expect(findFirst).toHaveBeenCalledWith({
      where: { userId: 'user-1', purpose: 'verify' },
      orderBy: { createdAt: 'desc' },
    })
  })

  it('Given a reset code, should not be redeemable as a verify code', async () => {
    const { tx, findFirst } = buildTx(null)

    await redeemEmailAuthCode(tx, 'user-1', 'reset', '048173', NOW)

    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ purpose: 'reset' }) }),
    )
  })
})

describe('[matchEmailAuthCode] and [consumeEmailAuthToken]', () => {
  it('Given a correct code, should return the token with the password it was issued for, still live', async () => {
    const { tx, deleteMany } = buildTx(
      liveToken({ candidatePasswordHash: 'scrypt$65536$8$1$c2FsdA$aGFzaA' }),
    )

    const matched = await matchEmailAuthCode(tx, 'user-1', 'verify', '048173', NOW)

    expect(matched).toEqual({
      id: 'token-1',
      candidatePasswordHash: 'scrypt$65536$8$1$c2FsdA$aGFzaA',
    })
    expect(deleteMany).not.toHaveBeenCalled()
  })

  it('Given a token another request already took, should report the consume as lost rather than won', async () => {
    const { tx } = buildTx(null)

    await expect(consumeEmailAuthToken(tx, 'token-1')).resolves.toBe(false)
  })

  it('Given a consume, should delete the row rather than keep a record that it was used', async () => {
    const { tx, deleteMany } = buildTx(liveToken())

    await expect(consumeEmailAuthToken(tx, 'token-1')).resolves.toBe(true)

    expect(deleteMany).toHaveBeenCalledWith({ where: { id: 'token-1' } })
  })
})

describe('[spendCandidatePasswordAttempt]', () => {
  it('Given a wrong password, should spend a password try and leave the code attempts untouched', async () => {
    const { tx, update, deleteOne } = buildTx(liveToken())

    await spendCandidatePasswordAttempt(tx, 'token-1')

    expect(update).toHaveBeenCalledTimes(1)
    expect(update).toHaveBeenCalledWith({
      where: { id: 'token-1' },
      data: { passwordAttempts: { increment: 1 } },
    })
    expect(deleteOne).not.toHaveBeenCalled()
  })

  it('Given the password cap is reached, should delete the token', async () => {
    const { tx, deleteOne } = buildTx(
      liveToken({ passwordAttempts: EMAIL_AUTH_MAX_PASSWORD_ATTEMPTS - 1 }),
    )

    await spendCandidatePasswordAttempt(tx, 'token-1')

    expect(deleteOne).toHaveBeenCalledWith({ where: { id: 'token-1' } })
  })

  it('Given the password cap is more generous than the code cap, should let a person mistype without losing the code', () => {
    expect(EMAIL_AUTH_MAX_PASSWORD_ATTEMPTS).toBeGreaterThan(EMAIL_AUTH_MAX_ATTEMPTS)
  })
})

// The two "you already have an account" notices issue no code, so without this
// marker they would sit behind the per-IP limit alone and a stranger rotating
// IPs could have Tides mail a real person repeatedly.
describe('[claimEmailNoticeSend]', () => {
  beforeEach(() => {
    getOneMock.mockReset().mockResolvedValue(null)
    txDeleteManyMock.mockReset().mockResolvedValue({ count: 0 })
    txCreateMock.mockReset().mockResolvedValue({})
  })

  it('Given no notice inside the window, should allow the send and record it', async () => {
    await expect(claimEmailNoticeSend('user-1', NOW)).resolves.toBe(true)

    const { data } = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.purpose).toBe(EMAIL_AUTH_NOTICE_PURPOSE)
    expect(data.userId).toBe('user-1')
  })

  it('Given a notice already sent inside the window, should refuse the send', async () => {
    getOneMock.mockResolvedValue({ id: 'recent' })

    await expect(claimEmailNoticeSend('user-1', NOW)).resolves.toBe(false)

    expect(txCreateMock).not.toHaveBeenCalled()
  })

  it('Given the throttle check, should use the same per-address window every other send uses', async () => {
    await claimEmailNoticeSend('user-1', NOW)

    expect(getOneMock).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        purpose: EMAIL_AUTH_NOTICE_PURPOSE,
        createdAt: { gt: new Date(NOW.getTime() - EMAIL_AUTH_RESEND_INTERVAL_MS) },
      },
    })
  })

  it('Given a marker row, should carry no code and expire with the window it enforces', async () => {
    await claimEmailNoticeSend('user-1', NOW)

    const { data } = txCreateMock.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect(data.codeHash).toBe('')
    expect(data.candidatePasswordHash).toBeUndefined()
    expect(data.expiresAt).toEqual(new Date(NOW.getTime() + EMAIL_AUTH_RESEND_INTERVAL_MS))
  })

  it('Given a marker row, should never be reachable as a code — an empty digest matches no HMAC', () => {
    expect(hashEmailAuthCode('token-1', '048173')).not.toBe('')
  })
})

describe('[purgeExpiredEmailAuthTokens]', () => {
  it('Given the hourly sweep, should delete only rows that expired more than a day ago', async () => {
    deleteManyMock.mockReset().mockResolvedValue({ count: 3 })

    await expect(purgeExpiredEmailAuthTokens(NOW)).resolves.toBe(3)

    expect(deleteManyMock).toHaveBeenCalledWith({
      where: {
        expiresAt: { lt: new Date(NOW.getTime() - EMAIL_AUTH_TOKEN_RETENTION_MS) },
      },
    })
  })
})
