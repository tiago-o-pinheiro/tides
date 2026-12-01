import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  EMAIL_AUTH_CODE_TTL_MINUTES,
  EMAIL_AUTH_MAX_ATTEMPTS,
  EMAIL_AUTH_RESEND_INTERVAL_MS,
} from './types/auth'

const SERVER_TOKEN_LIB = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../apps/server/src/modules/auth/lib/email-auth-token.ts',
)

const readNumber = (source: string, name: string): number => {
  const match = source.match(new RegExp(`${name}\\s*=\\s*([0-9*\\s]+)`))
  expect(match?.[1], `${name} was not found in ${SERVER_TOKEN_LIB}`).toBeTypeOf('string')
  return ((match as RegExpMatchArray)[1] as string)
    .split('*')
    .map((part) => Number(part.trim()))
    .reduce((product, factor) => product * factor, 1)
}

// The client clocks code expiry and the resend window itself, because the wire
// deliberately cannot tell a wrong code from an expired one. That only stays
// honest while these two numbers agree with the server's.
describe('[email auth] client-side timing agrees with the server', () => {
  const source = readFileSync(SERVER_TOKEN_LIB, 'utf8')

  it('Given the code TTL, should match the server constant the expiry copy quotes', () => {
    expect(EMAIL_AUTH_CODE_TTL_MINUTES).toBe(
      readNumber(source, 'EMAIL_AUTH_CODE_TTL_MINUTES'),
    )
  })

  it('Given the resend window, should match the interval the server throttles on', () => {
    expect(EMAIL_AUTH_RESEND_INTERVAL_MS).toBe(
      readNumber(source, 'EMAIL_AUTH_RESEND_INTERVAL_MS'),
    )
  })

  it('Given the attempt ceiling, should match the server bound the client stops one call short of', () => {
    expect(EMAIL_AUTH_MAX_ATTEMPTS).toBe(readNumber(source, 'EMAIL_AUTH_MAX_ATTEMPTS'))
  })
})
