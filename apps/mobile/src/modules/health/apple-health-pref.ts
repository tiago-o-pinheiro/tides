import * as SecureStore from 'expo-secure-store'

const APPLE_HEALTH_KEY = 'tides.appleHealth.enabled'
const APPLE_HEALTH_WRITE_HELD_KEY = 'tides.appleHealth.writeHeld'

let withdrawnThisSession = false

export const readAppleHealthEnabled = async (): Promise<boolean> => {
  if (withdrawnThisSession) return false
  try {
    return (await SecureStore.getItemAsync(APPLE_HEALTH_KEY)) === 'true'
  } catch {
    return false
  }
}

export const writeAppleHealthEnabled = async (enabled: boolean): Promise<boolean> => {
  try {
    await SecureStore.setItemAsync(APPLE_HEALTH_KEY, enabled ? 'true' : 'false')
    withdrawnThisSession = !enabled
    return enabled
  } catch {
    withdrawnThisSession = !enabled
    return readAppleHealthEnabled()
  }
}

export const clearAppleHealthEnabled = async (): Promise<void> => {
  withdrawnThisSession = false
  try {
    await SecureStore.deleteItemAsync(APPLE_HEALTH_KEY)
  } catch {
    withdrawnThisSession = true
  }
}

export const readAppleHealthWriteHeld = async (): Promise<boolean> => {
  try {
    return (await SecureStore.getItemAsync(APPLE_HEALTH_WRITE_HELD_KEY)) === 'true'
  } catch {
    return false
  }
}

export const markAppleHealthWriteHeld = async (): Promise<void> => {
  try {
    await SecureStore.setItemAsync(APPLE_HEALTH_WRITE_HELD_KEY, 'true')
  } catch {
    return
  }
}
