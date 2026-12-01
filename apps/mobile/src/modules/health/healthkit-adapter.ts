import { type StateOfMindLabelName } from './state-of-mind-table'

export type StateOfMindWrite = {
  kind: 'dailyMood'
  date: Date
  valence: number
  labels: readonly StateOfMindLabelName[]
  syncIdentifier: string
  syncVersion: number
}

export const SYNC_IDENTIFIER_METADATA_KEY = 'HKMetadataKeySyncIdentifier'
export const SYNC_VERSION_METADATA_KEY = 'HKMetadataKeySyncVersion'

const loadHealthKit = () => import('@kingstinct/react-native-healthkit')

export const isHealthDataAvailable = async (): Promise<boolean> =>
  (await loadHealthKit()).isHealthDataAvailableAsync()

export type StateOfMindWriteStatus = 'authorized' | 'denied' | 'notDetermined'

export const stateOfMindWriteStatus = async (): Promise<StateOfMindWriteStatus> => {
  const healthKit = await loadHealthKit()
  const status = healthKit.authorizationStatusFor(healthKit.StateOfMindTypeIdentifier)
  if (status === healthKit.AuthorizationStatus.sharingAuthorized) return 'authorized'
  if (status === healthKit.AuthorizationStatus.sharingDenied) return 'denied'
  return 'notDetermined'
}

export const canWriteStateOfMind = async (): Promise<boolean> =>
  (await stateOfMindWriteStatus()) === 'authorized'

export const requestStateOfMindWrite = async (): Promise<boolean> => {
  const healthKit = await loadHealthKit()
  await healthKit.requestAuthorization({ toShare: [healthKit.StateOfMindTypeIdentifier] })
  return canWriteStateOfMind()
}

export const saveStateOfMind = async (write: StateOfMindWrite): Promise<void> => {
  const healthKit = await loadHealthKit()
  await healthKit.saveStateOfMindSample(
    write.date,
    healthKit.StateOfMindKind.dailyMood,
    write.valence,
    write.labels.map((label) => healthKit.StateOfMindLabel[label]),
    [],
    {
      [SYNC_IDENTIFIER_METADATA_KEY]: write.syncIdentifier,
      [SYNC_VERSION_METADATA_KEY]: write.syncVersion,
    },
  )
}
