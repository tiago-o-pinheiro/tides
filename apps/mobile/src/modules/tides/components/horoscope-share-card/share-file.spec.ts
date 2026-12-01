import { beforeEach, describe, expect, it, vi } from 'vitest'

;(globalThis as { __DEV__?: boolean }).__DEV__ = false

const mocks = vi.hoisted(() => ({
  cacheDirectory: 'file:///cache/',
  readDirectoryAsync: vi.fn(async () => [] as string[]),
  deleteAsync: vi.fn(async (_uri: string) => {}),
  moveAsync: vi.fn(async (_args: { from: string; to: string }) => {}),
  isAvailableAsync: vi.fn(async () => true),
  shareAsync: vi.fn(async (_uri: string, _options?: Record<string, unknown>) => {}),
}))

vi.mock('expo-file-system/legacy', () => ({
  cacheDirectory: mocks.cacheDirectory,
  readDirectoryAsync: mocks.readDirectoryAsync,
  deleteAsync: mocks.deleteAsync,
  moveAsync: mocks.moveAsync,
}))

vi.mock('expo-sharing', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  shareAsync: mocks.shareAsync,
}))

const { SHARE_FILE_NAME, persistCaptureFile, prepareShareFile, presentShareSheet } = await import(
  './share-file'
)

const canvasWithUri = (uri: string) => ({ capture: async () => uri })
const throwingCanvas = (error: unknown) => ({
  capture: async () => {
    throw error
  },
})

describe('[persistCaptureFile]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.readDirectoryAsync.mockResolvedValue([])
  })

  it('Given a stale share file already in the cache directory, should sweep it before moving the new capture into place', async () => {
    mocks.readDirectoryAsync.mockResolvedValue([SHARE_FILE_NAME, 'unrelated-file.png'])

    const callOrder: string[] = []
    mocks.deleteAsync.mockImplementation(async (uri: string) => {
      callOrder.push(`delete:${uri}`)
    })
    mocks.moveAsync.mockImplementation(async () => {
      callOrder.push('move')
    })

    await persistCaptureFile('file:///tmp/capture.png')

    expect(mocks.deleteAsync).toHaveBeenCalledWith(`file:///cache/${SHARE_FILE_NAME}`, {
      idempotent: true,
    })
    expect(mocks.deleteAsync).not.toHaveBeenCalledWith(
      expect.stringContaining('unrelated-file.png'),
      expect.anything(),
    )
    expect(callOrder.indexOf(`delete:file:///cache/${SHARE_FILE_NAME}`)).toBeLessThan(
      callOrder.indexOf('move'),
    )
  })

  it('Given no stale file in the cache directory, should still move the capture to the fixed destination filename', async () => {
    const destUri = await persistCaptureFile('file:///tmp/capture.png')

    expect(destUri).toBe(`file:///cache/${SHARE_FILE_NAME}`)
    expect(mocks.moveAsync).toHaveBeenCalledWith({
      from: 'file:///tmp/capture.png',
      to: `file:///cache/${SHARE_FILE_NAME}`,
    })
  })

  it('Given the sweep fails, should still proceed to move the capture into place', async () => {
    mocks.readDirectoryAsync.mockRejectedValue(new Error('directory unavailable'))

    const destUri = await persistCaptureFile('file:///tmp/capture.png')

    expect(destUri).toBe(`file:///cache/${SHARE_FILE_NAME}`)
    expect(mocks.moveAsync).toHaveBeenCalled()
  })
})

describe('[prepareShareFile]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.readDirectoryAsync.mockResolvedValue([])
  })

  it('Given no canvas handle, should return null without touching the filesystem', async () => {
    const result = await prepareShareFile(null)

    expect(result).toBeNull()
    expect(mocks.moveAsync).not.toHaveBeenCalled()
  })

  it('Given a successful capture, should return the persisted destination uri', async () => {
    const result = await prepareShareFile(canvasWithUri('file:///tmp/capture.png'))

    expect(result).toBe(`file:///cache/${SHARE_FILE_NAME}`)
  })

  it('Given the capture itself throws, should return null rather than propagating the error', async () => {
    const result = await prepareShareFile(throwingCanvas(new Error('capture failed')))

    expect(result).toBeNull()
  })

  it('Given the capture succeeds but moving the file into place throws, should return null rather than propagating the error', async () => {
    mocks.moveAsync.mockRejectedValue(new Error('destination already exists'))

    const result = await prepareShareFile(canvasWithUri('file:///tmp/capture.png'))

    expect(result).toBeNull()
  })
})

describe('[presentShareSheet]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.isAvailableAsync.mockResolvedValue(true)
  })

  it('Given sharing is available, should present the sheet with only the mime type and UTI — no dialogTitle, no caption', async () => {
    await presentShareSheet(`file:///cache/${SHARE_FILE_NAME}`)

    expect(mocks.shareAsync).toHaveBeenCalledWith(`file:///cache/${SHARE_FILE_NAME}`, {
      mimeType: 'image/png',
      UTI: 'public.png',
    })
    const [, options] = mocks.shareAsync.mock.calls[0] as [string, Record<string, unknown>]
    expect(options).not.toHaveProperty('dialogTitle')
  })

  it('Given sharing presents successfully, should leave the persisted file in place rather than deleting it — the Android chooser handoff needs it after this call resolves', async () => {
    await presentShareSheet(`file:///cache/${SHARE_FILE_NAME}`)

    expect(mocks.deleteAsync).not.toHaveBeenCalled()
  })

  it('Given sharing is unavailable, should not attempt to present the sheet, and should delete the persisted file rather than leaving it behind', async () => {
    mocks.isAvailableAsync.mockResolvedValue(false)

    await presentShareSheet(`file:///cache/${SHARE_FILE_NAME}`)

    expect(mocks.shareAsync).not.toHaveBeenCalled()
    expect(mocks.deleteAsync).toHaveBeenCalledWith(`file:///cache/${SHARE_FILE_NAME}`, {
      idempotent: true,
    })
  })

  it('Given the share sheet itself throws, should not propagate the error, and should delete the persisted file rather than leaving it behind', async () => {
    mocks.shareAsync.mockRejectedValue(new Error('sheet dismissed unexpectedly'))

    await expect(presentShareSheet(`file:///cache/${SHARE_FILE_NAME}`)).resolves.toBeUndefined()
    expect(mocks.deleteAsync).toHaveBeenCalledWith(`file:///cache/${SHARE_FILE_NAME}`, {
      idempotent: true,
    })
  })

  it('Given deleting the file after a share-sheet failure itself throws, should still resolve without propagating', async () => {
    mocks.shareAsync.mockRejectedValue(new Error('sheet dismissed unexpectedly'))
    mocks.deleteAsync.mockRejectedValue(new Error('file already gone'))

    await expect(presentShareSheet(`file:///cache/${SHARE_FILE_NAME}`)).resolves.toBeUndefined()
  })
})
