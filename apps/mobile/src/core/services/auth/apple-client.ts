import * as AppleAuthentication from 'expo-apple-authentication'
import * as Crypto from 'expo-crypto'
import { Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import {
  APPLE_NAME_MAX_LENGTH,
  clearPendingAppleName,
  readPendingAppleName,
  writeAppleUserId,
  writePendingAppleName,
} from '../prefs'
import { adoptSession } from './adopt-session'
import { apiClient } from './api-client'
import { noteProviderName } from './provider-name'

const NONCE_BYTES = 32

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

const joinFullName = (
  fullName: AppleAuthentication.AppleAuthenticationFullName | null,
): string | undefined => {
  if (!fullName) return undefined
  const joined = [fullName.givenName, fullName.familyName]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .map((part) => part.trim())
    .join(' ')
  const capped = joined.slice(0, APPLE_NAME_MAX_LENGTH).trim()
  return capped.length > 0 ? capped : undefined
}

// Apple hands over the name on the first authorization only. Parking it before
// the request means a failed round-trip costs a retry, not the name itself.
const resolveFullName = async (
  credential: AppleAuthentication.AppleAuthenticationCredential,
): Promise<string | undefined> => {
  const offered = joinFullName(credential.fullName)
  if (offered) {
    await writePendingAppleName({ appleUserId: credential.user, name: offered })
    return offered
  }
  const pending = await readPendingAppleName()
  if (pending && pending.appleUserId === credential.user) return pending.name
  return undefined
}

export const signInWithApple = async (
  locale: SupportedLocale,
): Promise<Models.AuthSession> => {
  const rawNonce = toHex(await Crypto.getRandomBytesAsync(NONCE_BYTES))
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  )

  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  })

  if (!credential.identityToken) {
    throw new Error('Apple returned no identity token.')
  }

  const fullName = await resolveFullName(credential)

  const session = await apiClient.post<Models.AuthSession, Models.AppleSignInInput>(
    '/auth/apple',
    {
      identityToken: credential.identityToken,
      rawNonce,
      ...(credential.authorizationCode
        ? { authorizationCode: credential.authorizationCode }
        : {}),
      ...(fullName ? { fullName } : {}),
      locale,
    },
    { ...({ __tidesSkipAuth: true } as unknown as Record<string, unknown>) },
  )

  await clearPendingAppleName()
  await writeAppleUserId(credential.user)
  noteProviderName(session.user.id, fullName)
  return adoptSession(session)
}
