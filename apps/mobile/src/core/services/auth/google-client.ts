import { Platform } from 'react-native'
import * as Sentry from '@sentry/react-native'
import {
  GoogleSignin,
  type ConfigureParams,
} from '@react-native-google-signin/google-signin'

let configured = false
let hasReportedMissingWebClientId = false
let hasReportedMissingIosClientId = false

const readWebClientId = (): string | null => {
  const value = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
  return typeof value === 'string' && value.length > 0 ? value : null
}

const readIosClientId = (): string | null => {
  const value = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
  return typeof value === 'string' && value.length > 0 ? value : null
}

const reportMissingWebClientId = (): void => {
  if (hasReportedMissingWebClientId) return
  hasReportedMissingWebClientId = true

  Sentry.captureMessage(
    'Google web client id missing from the build; Google sign-in is never configured',
    {
      level: 'error',
      tags: {
        operation: 'google-signin-configure',
        reason: 'missing-web-client-id',
        platform: Platform.OS,
        envVarName: 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
      },
    },
  )

  if (__DEV__) {
    console.warn(
      '[auth] EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set — Google sign-in will fail until it is. Supply it as an EAS environment variable.',
    )
  }
}

const reportMissingIosClientId = (): void => {
  if (hasReportedMissingIosClientId) return
  hasReportedMissingIosClientId = true

  Sentry.captureMessage(
    'Google iOS client id missing from the build; every Google sign-in on iOS throws at clientID resolution',
    {
      level: 'error',
      tags: {
        operation: 'google-signin-configure',
        reason: 'missing-ios-client-id',
        platform: Platform.OS,
        envVarName: 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
      },
    },
  )

  if (__DEV__) {
    console.warn(
      '[auth] EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is not set — Google sign-in will fail on iOS until it is. Supply it as an EAS environment variable.',
    )
  }
}

export const configureGoogleSignIn = (): void => {
  if (configured) return
  const webClientId = readWebClientId()
  if (!webClientId) {
    reportMissingWebClientId()
    return
  }
  const iosClientId = Platform.OS === 'ios' ? readIosClientId() : null
  if (Platform.OS === 'ios' && !iosClientId) reportMissingIosClientId()
  const params: ConfigureParams = {
    webClientId,
    offlineAccess: false,
    ...(iosClientId ? { iosClientId } : {}),
  }
  GoogleSignin.configure(params)
  configured = true
}
