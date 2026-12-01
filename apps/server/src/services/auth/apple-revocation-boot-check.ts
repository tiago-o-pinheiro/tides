import type { FastifyBaseLogger } from 'fastify'
import { isAppleRevocationConfigured } from './apple'
import { appleConfig } from './config'

const REVOCATION_ENV_READERS = {
  APPLE_TEAM_ID: appleConfig.teamId,
  APPLE_KEY_ID: appleConfig.keyId,
  APPLE_PRIVATE_KEY: appleConfig.privateKey,
} as const

export const APPLE_REVOCATION_DISABLED_LOG =
  '[apple:revocation] DISABLED — deleting an account will not revoke its Apple sign-in. ' +
  'The privacy policy states that it does, and Apple requires it. ' +
  'Set the missing variables from the Apple .p8 sign-in key.'

export const missingAppleRevocationEnv = (): string[] =>
  Object.entries(REVOCATION_ENV_READERS)
    .filter(([, read]) => read() === null)
    .map(([name]) => name)

export const logAppleRevocationStatus = (log: FastifyBaseLogger): void => {
  if (process.env.NODE_ENV !== 'production') return
  if (isAppleRevocationConfigured()) return
  log.error({ missing: missingAppleRevocationEnv() }, APPLE_REVOCATION_DISABLED_LOG)
}
