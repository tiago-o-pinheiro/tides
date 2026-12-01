import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system/legacy'

const DIRECTORY_NAME = 'voice-recordings/'
const RECORDING_EXTENSION = '.m4a'
const PENDING_DELETIONS_KEY = 'tides.voice.pendingDeletions'

export const voiceRecordingsDirectory = (): string => `${FileSystem.cacheDirectory ?? ''}${DIRECTORY_NAME}`

const readPendingDeletions = async (): Promise<string[]> => {
  try {
    const raw = await AsyncStorage.getItem(PENDING_DELETIONS_KEY)
    const parsed: unknown = raw === null ? [] : JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === 'string') : []
  } catch {
    return []
  }
}

const rememberForDeletion = async (uri: string): Promise<void> => {
  try {
    const pending = await readPendingDeletions()
    if (!pending.includes(uri)) await AsyncStorage.setItem(PENDING_DELETIONS_KEY, JSON.stringify([...pending, uri]))
  } catch {
    return
  }
}

export const deleteRecording = async (uri: string): Promise<void> => {
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true })
  } catch {
    await rememberForDeletion(uri)
  }
}

export const moveIntoVoiceDirectory = async (uri: string): Promise<string> => {
  const directory = voiceRecordingsDirectory()
  const destination = `${directory}${Date.now()}${RECORDING_EXTENSION}`
  try {
    await FileSystem.makeDirectoryAsync(directory, { intermediates: true })
    await FileSystem.moveAsync({ from: uri, to: destination })
    return destination
  } catch {
    await rememberForDeletion(uri)
    return uri
  }
}

export const purgeVoiceRecordings = async (): Promise<void> => {
  const stillPending: string[] = []
  for (const uri of await readPendingDeletions()) {
    try {
      await FileSystem.deleteAsync(uri, { idempotent: true })
    } catch {
      stillPending.push(uri)
    }
  }
  try {
    await AsyncStorage.setItem(PENDING_DELETIONS_KEY, JSON.stringify(stillPending))
  } catch {
    return
  } finally {
    try {
      await FileSystem.deleteAsync(voiceRecordingsDirectory(), { idempotent: true })
    } catch {
      return
    }
  }
}
