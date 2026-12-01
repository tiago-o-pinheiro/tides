import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import {
  EMAIL_PASSWORD_MAX_LENGTH,
  EMAIL_PASSWORD_MIN_LENGTH,
} from '@tides/models'

export const SCRYPT_COST = 65536
export const SCRYPT_BLOCK_SIZE = 8
export const SCRYPT_PARALLELISM = 1
export const SCRYPT_KEY_LENGTH = 32

// 128 MiB is what N=65536, r=8 actually allocates; Node's default maxmem of
// 32 MiB throws before the KDF ever runs. The headroom above 128 covers the
// allocator, not a cost increase.
const SCRYPT_MAX_MEMORY_BYTES = 192 * 1024 * 1024

const SALT_BYTES = 16
const ENCODED_PREFIX = 'scrypt'
const ENCODED_SEGMENTS = 6

// Each in-flight derivation holds ~128 MiB. Two at a time is what a small
// Railway instance survives; the rest wait rather than racing the process into
// an OOM on a burst of sign-ins.
const MAX_CONCURRENT_DERIVATIONS = 2

let activeDerivations = 0
const waitingDerivations: Array<() => void> = []

const acquireDerivationSlot = (): Promise<void> => {
  if (activeDerivations < MAX_CONCURRENT_DERIVATIONS) {
    activeDerivations += 1
    return Promise.resolve()
  }
  return new Promise<void>((resolve) => {
    waitingDerivations.push(() => {
      activeDerivations += 1
      resolve()
    })
  })
}

const releaseDerivationSlot = (): void => {
  activeDerivations -= 1
  const next = waitingDerivations.shift()
  if (next) next()
}

export type ScryptParams = {
  cost: number
  blockSize: number
  parallelism: number
  keyLength: number
}

const CURRENT_PARAMS: ScryptParams = {
  cost: SCRYPT_COST,
  blockSize: SCRYPT_BLOCK_SIZE,
  parallelism: SCRYPT_PARALLELISM,
  keyLength: SCRYPT_KEY_LENGTH,
}

const deriveKey = async (
  password: string,
  salt: Buffer,
  params: ScryptParams,
): Promise<Buffer> => {
  await acquireDerivationSlot()
  try {
    return await new Promise<Buffer>((resolve, reject) => {
      scrypt(
        password.normalize('NFKC'),
        salt,
        params.keyLength,
        {
          N: params.cost,
          r: params.blockSize,
          p: params.parallelism,
          maxmem: SCRYPT_MAX_MEMORY_BYTES,
        },
        (error, derived) => {
          if (error) reject(error)
          else resolve(derived)
        },
      )
    })
  } finally {
    releaseDerivationSlot()
  }
}

const encode = (salt: Buffer, key: Buffer, params: ScryptParams): string =>
  [
    ENCODED_PREFIX,
    params.cost,
    params.blockSize,
    params.parallelism,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$')

type DecodedHash = { params: ScryptParams; salt: Buffer; key: Buffer }

// Parameters come out of the stored string, never out of the constants above,
// so raising the cost later leaves every existing hash verifiable.
export const decodePasswordHash = (encoded: string): DecodedHash | null => {
  const segments = encoded.split('$')
  if (segments.length !== ENCODED_SEGMENTS) return null
  const [prefix, cost, blockSize, parallelism, saltPart, keyPart] = segments
  if (prefix !== ENCODED_PREFIX) return null

  const parsed = [cost, blockSize, parallelism].map((part) => Number.parseInt(part ?? '', 10))
  if (parsed.some((value) => !Number.isSafeInteger(value) || value <= 0)) return null

  const salt = Buffer.from(saltPart ?? '', 'base64url')
  const key = Buffer.from(keyPart ?? '', 'base64url')
  if (salt.length === 0 || key.length === 0) return null

  const [parsedCost, parsedBlockSize, parsedParallelism] = parsed as [number, number, number]
  return {
    params: {
      cost: parsedCost,
      blockSize: parsedBlockSize,
      parallelism: parsedParallelism,
      keyLength: key.length,
    },
    salt,
    key,
  }
}

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES)
  const key = await deriveKey(password, salt, CURRENT_PARAMS)
  return encode(salt, key, CURRENT_PARAMS)
}

export const verifyPassword = async (
  password: string,
  encoded: string,
): Promise<boolean> => {
  const decoded = decodePasswordHash(encoded)
  if (!decoded) return false

  const candidate = await deriveKey(password, decoded.salt, decoded.params)
  if (candidate.length !== decoded.key.length) return false
  return timingSafeEqual(candidate, decoded.key)
}

let decoyHash: Promise<string> | null = null

const DECOY_INPUT = 'tides-decoy-derivation-input'

// A derivation that answers nothing. Endpoints whose contract is to refuse the
// question "does this address have an account" must spend the same work on a
// miss as on a hit, or the stopwatch answers what the response body will not.
export const burnDecoyDerivation = async (
  password: string = DECOY_INPUT,
): Promise<void> => {
  decoyHash ??= hashPassword(randomBytes(32).toString('base64url'))
  await verifyPassword(password, await decoyHash)
}

export const verifyPasswordAgainstDecoy = async (password: string): Promise<false> => {
  await burnDecoyDerivation(password)
  return false
}

// NIST 800-63B: length and known-compromise screening, never composition. The
// list is the short head of the breach-frequency curve that still clears the
// ten-character floor, plus the classics a floor alone would let through.
const COMMON_PASSWORDS = new Set([
  '123456',
  '123456789',
  '1234567890',
  '12345678',
  '111111',
  'password',
  'password1',
  'password12',
  'password123',
  'passw0rd',
  'p@ssw0rd',
  'p@ssword123',
  'qwerty',
  'qwerty123',
  'qwertyuiop',
  'qwerty12345',
  '1q2w3e4r5t',
  '1qaz2wsx',
  'zaq12wsx',
  'abc123456',
  'a1b2c3d4e5',
  'iloveyou',
  'iloveyou1',
  'princess1',
  'sunshine1',
  'football1',
  'baseball1',
  'superman1',
  'trustno1',
  'welcome123',
  'admin12345',
  'letmein123',
  'monkey1234',
  'dragon1234',
  'starwars1',
  'whatever1',
  'michael123',
  'jennifer1',
  'liverpool1',
  'chocolate1',
  'tidesapp123',
])

export const PASSWORD_REJECTIONS = {
  tooShort: 'PASSWORD_TOO_SHORT',
  tooLong: 'PASSWORD_TOO_LONG',
  looksLikeEmail: 'PASSWORD_LOOKS_LIKE_EMAIL',
  tooCommon: 'PASSWORD_TOO_COMMON',
} as const
export type PasswordRejection =
  (typeof PASSWORD_REJECTIONS)[keyof typeof PASSWORD_REJECTIONS]

export type PasswordPolicyResult =
  | { accepted: true }
  | { accepted: false; rejection: PasswordRejection }

export const validatePassword = (
  password: string,
  email: string,
): PasswordPolicyResult => {
  if (password.length < EMAIL_PASSWORD_MIN_LENGTH) {
    return { accepted: false, rejection: PASSWORD_REJECTIONS.tooShort }
  }
  if (password.length > EMAIL_PASSWORD_MAX_LENGTH) {
    return { accepted: false, rejection: PASSWORD_REJECTIONS.tooLong }
  }

  const folded = password.trim().toLowerCase()
  const foldedEmail = email.trim().toLowerCase()
  const localPart = foldedEmail.split('@')[0] ?? ''
  if (folded === foldedEmail || (localPart.length > 0 && folded === localPart)) {
    return { accepted: false, rejection: PASSWORD_REJECTIONS.looksLikeEmail }
  }

  if (COMMON_PASSWORDS.has(folded)) {
    return { accepted: false, rejection: PASSWORD_REJECTIONS.tooCommon }
  }

  return { accepted: true }
}
