import * as FileSystem from 'expo-file-system/legacy'
import * as Sharing from 'expo-sharing'

export const SHARE_FILE_NAME = 'tides-week.png'

const sweepStaleShareFile = async (cacheDirectory: string): Promise<void> => {
  try {
    const entries = await FileSystem.readDirectoryAsync(cacheDirectory)
    await Promise.all(
      entries
        .filter((entry) => entry === SHARE_FILE_NAME)
        .map((entry) =>
          FileSystem.deleteAsync(cacheDirectory + entry, { idempotent: true }).catch(() => {}),
        ),
    )
  } catch {}
}

export const persistCaptureFile = async (tmpUri: string): Promise<string> => {
  const cacheDirectory = FileSystem.cacheDirectory as string
  const destUri = `${cacheDirectory}${SHARE_FILE_NAME}`
  await sweepStaleShareFile(cacheDirectory)
  await FileSystem.moveAsync({ from: tmpUri, to: destUri })
  return destUri
}

export type ShareCanvasCapture = { capture: () => Promise<string> }

export const prepareShareFile = async (
  canvas: ShareCanvasCapture | null,
): Promise<string | null> => {
  if (canvas === null) return null
  try {
    const tmpUri = await canvas.capture()
    return await persistCaptureFile(tmpUri)
  } catch (error) {
    if (__DEV__) {
      console.warn('[tides] horoscope-share-card: capture failed', error)
    }
    return null
  }
}

export const presentShareSheet = async (uri: string): Promise<void> => {
  try {
    const available = await Sharing.isAvailableAsync()
    if (!available) {
      await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {})
      return
    }
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' })
  } catch (error) {
    if (__DEV__) {
      console.warn('[tides] horoscope-share-card: share sheet failed', error)
    }
    await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {})
  }
}
