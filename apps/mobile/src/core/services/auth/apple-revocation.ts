import { Platform } from 'react-native'
import * as AppleAuthentication from 'expo-apple-authentication'
import { readAppleUserId } from '../prefs'
import { performSignOut } from './sign-out'

// Do not reintroduce getCredentialStateAsync as a sign-out trigger. AuthKit hands the completion
// handler `.revoked` together with a nil error when it cannot determine the state, so at the JS
// boundary a real revocation is indistinguishable from a failed lookup — no native patch recovers
// information the framework never provides, and the probe signed live users out on every Apple
// sign-in. credentialRevokedNotification is posted only on a genuine revocation and is the only
// trustworthy signal.
const signOutRevokedAppleSession = async (): Promise<void> => {
  try {
    // The notification is process-wide and payload-less: without this guard an Apple revocation
    // that has nothing to do with the current session signs a Google-only user out.
    const appleUserId = await readAppleUserId()
    if (!appleUserId) return
    await performSignOut()
  } catch (error) {
    if (__DEV__) console.warn('[tides] Apple revocation sign-out failed', error)
  }
}

export const watchAppleRevocation = (): (() => void) => {
  if (Platform.OS !== 'ios') return () => {}

  const subscription = AppleAuthentication.addRevokeListener(() => {
    void signOutRevokedAppleSession()
  })

  return () => {
    subscription.remove()
  }
}
