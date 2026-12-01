import { randomBytes, scrypt } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  PASSWORD_REJECTIONS,
  SCRYPT_BLOCK_SIZE,
  SCRYPT_COST,
  SCRYPT_KEY_LENGTH,
  SCRYPT_PARALLELISM,
  decodePasswordHash,
  hashPassword,
  validatePassword,
  verifyPassword,
  verifyPasswordAgainstDecoy,
} from './password'

const SLOW = 30_000

const encodeWith = async (
  password: string,
  params: { cost: number; blockSize: number; parallelism: number; keyLength: number },
): Promise<string> => {
  const salt = randomBytes(16)
  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password.normalize('NFKC'),
      salt,
      params.keyLength,
      {
        N: params.cost,
        r: params.blockSize,
        p: params.parallelism,
        maxmem: 192 * 1024 * 1024,
      },
      (error, derived) => (error ? reject(error) : resolve(derived)),
    )
  })
  return [
    'scrypt',
    params.cost,
    params.blockSize,
    params.parallelism,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$')
}

describe('[password] hashing', () => {
  it(
    'Given a password, should round-trip through hash and verify',
    async () => {
      const encoded = await hashPassword('a quiet afternoon')

      await expect(verifyPassword('a quiet afternoon', encoded)).resolves.toBe(true)
    },
    SLOW,
  )

  it(
    'Given a wrong password, should refuse the stored hash',
    async () => {
      const encoded = await hashPassword('a quiet afternoon')

      await expect(verifyPassword('a quiet afternoo', encoded)).resolves.toBe(false)
    },
    SLOW,
  )

  it(
    'Given the same password hashed twice, should produce different encodings (per-hash salt)',
    async () => {
      const [first, second] = await Promise.all([
        hashPassword('a quiet afternoon'),
        hashPassword('a quiet afternoon'),
      ])

      expect(first).not.toBe(second)
    },
    SLOW,
  )

  it(
    'Given a stored hash, should encode the versioned scrypt format carrying its own parameters',
    async () => {
      const encoded = await hashPassword('a quiet afternoon')

      expect(encoded.startsWith(`scrypt$${SCRYPT_COST}$${SCRYPT_BLOCK_SIZE}$${SCRYPT_PARALLELISM}$`)).toBe(true)
      expect(decodePasswordHash(encoded)?.params).toEqual({
        cost: SCRYPT_COST,
        blockSize: SCRYPT_BLOCK_SIZE,
        parallelism: SCRYPT_PARALLELISM,
        keyLength: SCRYPT_KEY_LENGTH,
      })
    },
    SLOW,
  )

  it(
    'Given a tampered digest, should refuse it',
    async () => {
      const encoded = await hashPassword('a quiet afternoon')
      const segments = encoded.split('$')
      const digest = Buffer.from(segments[5] ?? '', 'base64url')
      digest[0] = (digest[0] ?? 0) ^ 0xff
      segments[5] = digest.toString('base64url')

      await expect(verifyPassword('a quiet afternoon', segments.join('$'))).resolves.toBe(false)
    },
    SLOW,
  )

  it(
    'Given a tampered salt, should refuse it',
    async () => {
      const encoded = await hashPassword('a quiet afternoon')
      const segments = encoded.split('$')
      const salt = Buffer.from(segments[4] ?? '', 'base64url')
      salt[0] = (salt[0] ?? 0) ^ 0xff
      segments[4] = salt.toString('base64url')

      await expect(verifyPassword('a quiet afternoon', segments.join('$'))).resolves.toBe(false)
    },
    SLOW,
  )

  it(
    'Given a hash written with parameters other than the current constants, should still verify it',
    async () => {
      const legacy = await encodeWith('a quiet afternoon', {
        cost: 16384,
        blockSize: 8,
        parallelism: 1,
        keyLength: 64,
      })

      expect(legacy.startsWith('scrypt$16384$8$1$')).toBe(true)
      await expect(verifyPassword('a quiet afternoon', legacy)).resolves.toBe(true)
      await expect(verifyPassword('something else', legacy)).resolves.toBe(false)
    },
    SLOW,
  )

  it('Given a malformed stored value, should refuse rather than throw', async () => {
    await expect(verifyPassword('a quiet afternoon', '')).resolves.toBe(false)
    await expect(verifyPassword('a quiet afternoon', 'not-a-hash')).resolves.toBe(false)
    await expect(verifyPassword('a quiet afternoon', 'bcrypt$65536$8$1$aaaa$bbbb')).resolves.toBe(false)
    await expect(verifyPassword('a quiet afternoon', 'scrypt$0$8$1$aaaa$bbbb')).resolves.toBe(false)
    await expect(verifyPassword('a quiet afternoon', 'scrypt$x$8$1$aaaa$bbbb')).resolves.toBe(false)
    await expect(verifyPassword('a quiet afternoon', 'scrypt$65536$8$1$$bbbb')).resolves.toBe(false)
  })

  it(
    "Given node's default maxmem, should throw at these parameters — the raised ceiling is load-bearing",
    async () => {
      const withDefaultMaxmem = new Promise<Buffer>((resolve, reject) => {
        scrypt(
          'a quiet afternoon',
          randomBytes(16),
          SCRYPT_KEY_LENGTH,
          { N: SCRYPT_COST, r: SCRYPT_BLOCK_SIZE, p: SCRYPT_PARALLELISM },
          (error, derived) => (error ? reject(error) : resolve(derived)),
        )
      })

      await expect(withDefaultMaxmem).rejects.toThrow()
      await expect(hashPassword('a quiet afternoon')).resolves.toContain('scrypt$')
    },
    SLOW,
  )

  it(
    'Given an address with no account, should still pay for a derivation and report no match',
    async () => {
      await expect(verifyPasswordAgainstDecoy('a quiet afternoon')).resolves.toBe(false)
      await expect(verifyPasswordAgainstDecoy('a quiet afternoon')).resolves.toBe(false)
    },
    SLOW,
  )

  it(
    'Given more concurrent hashes than the derivation bound, should resolve every one of them',
    async () => {
      const passwords = Array.from({ length: 6 }, (_, index) => `a quiet afternoon ${index}`)

      const encoded = await Promise.all(passwords.map((password) => hashPassword(password)))

      expect(new Set(encoded).size).toBe(passwords.length)
      const verified = await Promise.all(
        passwords.map((password, index) => verifyPassword(password, encoded[index] ?? '')),
      )
      expect(verified).toEqual(passwords.map(() => true))
    },
    SLOW,
  )
})

describe('[password] policy', () => {
  const email = 'someone@example.com'

  it('Given a password at the ten-character floor, should accept it', () => {
    expect(validatePassword('ten chars.', email)).toEqual({ accepted: true })
  })

  it('Given a password below the floor, should reject it as too short', () => {
    expect(validatePassword('nine char', email)).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.tooShort,
    })
  })

  it('Given a password past two hundred characters, should reject it as too long', () => {
    expect(validatePassword('x'.repeat(201), email)).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.tooLong,
    })
  })

  it('Given a long password with no digit or symbol, should accept it — length, not composition', () => {
    expect(validatePassword('correct horse battery staple', email)).toEqual({ accepted: true })
  })

  it("Given the email's local part in any casing, should reject it", () => {
    expect(validatePassword('SomeOne', 'someone@example.com')).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.tooShort,
    })
    expect(validatePassword('LongLocalPart', 'longlocalpart@example.com')).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.looksLikeEmail,
    })
  })

  it('Given the full email address in any casing, should reject it', () => {
    expect(validatePassword('SomeOne@Example.COM', email)).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.looksLikeEmail,
    })
  })

  it('Given a password from the deny-list, should reject it as too common', () => {
    expect(validatePassword('password123', email)).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.tooCommon,
    })
    expect(validatePassword('QWERTYUIOP', email)).toEqual({
      accepted: false,
      rejection: PASSWORD_REJECTIONS.tooCommon,
    })
  })
})
