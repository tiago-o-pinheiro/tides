import { describe, expect, it, vi } from 'vitest'

const libraryLoaded = vi.hoisted(() => vi.fn())
const authorizationStatusFor = vi.hoisted(() => vi.fn<() => number>(() => 2))

vi.mock('@kingstinct/react-native-healthkit', () => {
  libraryLoaded()
  return {
    StateOfMindTypeIdentifier: 'HKStateOfMindTypeIdentifier',
    AuthorizationStatus: { notDetermined: 0, sharingDenied: 1, sharingAuthorized: 2 },
    StateOfMindKind: { dailyMood: 2 },
    StateOfMindLabel: { happy: 17, content: 8, anxious: 4, sad: 27 },
    authorizationStatusFor,
    requestAuthorization: vi.fn(async () => true),
    saveStateOfMindSample: vi.fn(async () => undefined),
  }
})

describe('[healthkit-adapter]', () => {
  it('Given the adapter is only imported, should not load the native library', async () => {
    await import('./healthkit-adapter')

    expect(libraryLoaded).not.toHaveBeenCalled()
  })

  it('Given a write, should send the sync identifier and version as metadata and no associations', async () => {
    const healthKit = await import('@kingstinct/react-native-healthkit')
    const { saveStateOfMind } = await import('./healthkit-adapter')
    const date = new Date('2026-10-10T20:15:00.000Z')

    await saveStateOfMind({
      kind: 'dailyMood',
      date,
      valence: 0.6,
      labels: ['happy'],
      syncIdentifier: 'e1',
      syncVersion: 1760127300000,
    })

    expect(healthKit.saveStateOfMindSample).toHaveBeenCalledWith(date, 2, 0.6, [17], [], {
      HKMetadataKeySyncIdentifier: 'e1',
      HKMetadataKeySyncVersion: 1760127300000,
    })
  })

  it('Given an authorization request, should ask to share State of Mind and read nothing', async () => {
    const healthKit = await import('@kingstinct/react-native-healthkit')
    const { requestStateOfMindWrite } = await import('./healthkit-adapter')

    expect(await requestStateOfMindWrite()).toBe(true)
    expect(healthKit.requestAuthorization).toHaveBeenCalledWith({
      toShare: ['HKStateOfMindTypeIdentifier'],
    })
  })

  it('Given the request resolves true but the status stays notDetermined, should not report a grant', async () => {
    authorizationStatusFor.mockReturnValue(0)
    const { requestStateOfMindWrite } = await import('./healthkit-adapter')

    expect(await requestStateOfMindWrite()).toBe(false)
  })

  it('Given the request resolves true but the status is sharingDenied, should not report a grant', async () => {
    authorizationStatusFor.mockReturnValue(1)
    const { requestStateOfMindWrite, canWriteStateOfMind } = await import('./healthkit-adapter')

    expect(await requestStateOfMindWrite()).toBe(false)
    expect(await canWriteStateOfMind()).toBe(false)
  })

  it('Given each status, should report authorized, denied or notDetermined', async () => {
    const { stateOfMindWriteStatus } = await import('./healthkit-adapter')
    const read = async (status: number) => {
      authorizationStatusFor.mockReturnValue(status)
      return stateOfMindWriteStatus()
    }

    expect([await read(2), await read(1), await read(0)]).toEqual([
      'authorized',
      'denied',
      'notDetermined',
    ])
  })

  it('Given the sync metadata, should use the real HealthKit constant values and write nothing else', async () => {
    const healthKit = await import('@kingstinct/react-native-healthkit')
    const { saveStateOfMind, SYNC_IDENTIFIER_METADATA_KEY, SYNC_VERSION_METADATA_KEY } =
      await import('./healthkit-adapter')

    expect(SYNC_IDENTIFIER_METADATA_KEY).toBe('HKMetadataKeySyncIdentifier')
    expect(SYNC_VERSION_METADATA_KEY).toBe('HKMetadataKeySyncVersion')

    await saveStateOfMind({
      kind: 'dailyMood',
      date: new Date('2026-10-10T20:15:00.000Z'),
      valence: 0,
      labels: [],
      syncIdentifier: 'e1',
      syncVersion: 1,
    })

    const calls = vi.mocked(healthKit.saveStateOfMindSample).mock.calls
    const metadata = calls[calls.length - 1]?.[5] as Record<string, unknown>
    expect(Object.keys(metadata).sort()).toEqual([
      'HKMetadataKeySyncIdentifier',
      'HKMetadataKeySyncVersion',
    ])
    expect(typeof metadata['HKMetadataKeySyncVersion']).toBe('number')
  })
})
