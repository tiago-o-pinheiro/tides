
import * as FileSystem from 'expo-file-system/legacy'
import * as Sharing from 'expo-sharing'
import * as Sentry from '@sentry/react-native'
import { Models } from '@tides/models'

const buildFileName = (now: Date): string => {
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `tides-export-${yyyy}-${mm}-${dd}.json`
}

const EXPORT_FILE_PREFIX = 'tides-export-'

const sweepStaleExports = async (): Promise<void> => {
  const cacheDirectory = FileSystem.cacheDirectory as string
  try {
    const entries = await FileSystem.readDirectoryAsync(cacheDirectory)
    await Promise.all(
      entries
        .filter((entry) => entry.startsWith(EXPORT_FILE_PREFIX))
        .map((entry) =>
          FileSystem.deleteAsync(cacheDirectory + entry, { idempotent: true }).catch(() => {})
        )
    )
  } catch {
  }
}

export const shareExport = async (payload: Models.UserExport): Promise<boolean> => {
  const fileName = buildFileName(new Date())
  const uri = (FileSystem.cacheDirectory as string) + fileName
  await sweepStaleExports()
  try {
    const body = JSON.stringify(payload, null, 2)

    await FileSystem.writeAsStringAsync(uri, body, {
      encoding: FileSystem.EncodingType.UTF8,
    })

    const available = await Sharing.isAvailableAsync()
    if (!available) {
      Sentry.captureException(new Error('Account export sharing unavailable'), {
        tags: { operation: 'account-export', phase: 'share' },
      })
      await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {})
      return false
    }

    await Sharing.shareAsync(uri, {
      mimeType: 'application/json',
      dialogTitle: fileName,
      UTI: 'public.json',
    })
    return true
  } catch {
    Sentry.captureException(new Error('Account export sharing failed'), {
      tags: { operation: 'account-export', phase: 'share' },
    })
    await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {})
    return false
  }
}
