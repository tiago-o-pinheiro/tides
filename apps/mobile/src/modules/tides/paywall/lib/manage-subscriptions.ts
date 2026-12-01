import { Linking, Platform } from 'react-native'

const IOS_MANAGE_URL = 'https://apps.apple.com/account/subscriptions'
const ANDROID_MANAGE_URL = 'https://play.google.com/store/account/subscriptions'

export const openManageSubscriptions = async (): Promise<void> => {
  const url = Platform.OS === 'ios' ? IOS_MANAGE_URL : ANDROID_MANAGE_URL
  try {
    await Linking.openURL(url)
  } catch {
  }
}
