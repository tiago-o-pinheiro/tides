import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  ;(globalThis as { __DEV__?: boolean }).__DEV__ = false
})

const mocks = vi.hoisted(() => ({
  cacheDirectory: 'file:///cache/',
  readDirectoryAsync: vi.fn(async () => [] as string[]),
  writeAsStringAsync: vi.fn(async () => {}),
  deleteAsync: vi.fn(async (_uri: string) => {}),
  isAvailableAsync: vi.fn(async () => true),
  shareAsync: vi.fn(async () => {}),
  captureException: vi.fn(),
}))

vi.mock('expo-file-system/legacy', () => ({
  cacheDirectory: mocks.cacheDirectory,
  EncodingType: { UTF8: 'utf8' },
  readDirectoryAsync: mocks.readDirectoryAsync,
  writeAsStringAsync: mocks.writeAsStringAsync,
  deleteAsync: mocks.deleteAsync,
}))

vi.mock('expo-sharing', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  shareAsync: mocks.shareAsync,
}))

vi.mock('@sentry/react-native', () => ({ captureException: mocks.captureException }))

const { shareExport } = await import('./share-export')

const payload = { entries: [] } as unknown as Parameters<typeof shareExport>[0]

describe('[shareExport]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.readDirectoryAsync.mockResolvedValue([])
    mocks.isAvailableAsync.mockResolvedValue(true)
    mocks.writeAsStringAsync.mockResolvedValue(undefined)
    mocks.shareAsync.mockResolvedValue(undefined)
  })

  it('Given stale export files in the cache directory, should sweep them before writing the new export', async () => {
    mocks.readDirectoryAsync.mockResolvedValue([
      'tides-export-2026-01-01.json',
      'unrelated-file.txt',
    ])

    const callOrder: string[] = []
    mocks.deleteAsync.mockImplementation(async (uri: string) => {
      callOrder.push(`delete:${uri}`)
    })
    mocks.writeAsStringAsync.mockImplementation(async () => {
      callOrder.push('write')
    })

    await shareExport(payload)

    expect(mocks.deleteAsync).toHaveBeenCalledWith(
      'file:///cache/tides-export-2026-01-01.json',
      { idempotent: true }
    )
    expect(mocks.deleteAsync).not.toHaveBeenCalledWith(
      expect.stringContaining('unrelated-file.txt'),
      expect.anything()
    )
    expect(callOrder.indexOf('delete:file:///cache/tides-export-2026-01-01.json')).toBeLessThan(
      callOrder.indexOf('write')
    )
  })

  it('Given a successful share hand-off, should not delete the freshly written export file', async () => {
    const ok = await shareExport(payload)

    expect(ok).toBe(true)
    expect(mocks.shareAsync).toHaveBeenCalled()
    expect(mocks.deleteAsync).not.toHaveBeenCalled()
    expect(mocks.captureException).not.toHaveBeenCalled()
  })

  it('Given sharing is unavailable, should delete the freshly written export file since nothing will read it', async () => {
    mocks.isAvailableAsync.mockResolvedValue(false)

    const ok = await shareExport(payload)

    expect(ok).toBe(false)
    expect(mocks.shareAsync).not.toHaveBeenCalled()
    expect(mocks.deleteAsync).toHaveBeenCalledWith(
      expect.stringContaining('tides-export-'),
      { idempotent: true }
    )
    expect(mocks.captureException).toHaveBeenCalledTimes(1)
    expect(mocks.captureException.mock.calls[0]![0].message).toBe('Account export sharing unavailable')
  })

  it('Given the sweep fails, should still proceed to write and share the export', async () => {
    mocks.readDirectoryAsync.mockRejectedValue(new Error('directory unavailable'))

    const ok = await shareExport(payload)

    expect(ok).toBe(true)
    expect(mocks.writeAsStringAsync).toHaveBeenCalled()
    expect(mocks.shareAsync).toHaveBeenCalled()
    expect(mocks.captureException).not.toHaveBeenCalled()
  })

  it.each(['write', 'share'])('reports one sanitized %s failure without the file payload', async (stage) => {
    const privateError = new Error('reflection: private words')
    if (stage === 'write') mocks.writeAsStringAsync.mockRejectedValueOnce(privateError)
    else mocks.shareAsync.mockRejectedValueOnce(privateError)

    expect(await shareExport(payload)).toBe(false)
    expect(mocks.captureException).toHaveBeenCalledTimes(1)
    const [reported, context] = mocks.captureException.mock.calls[0]!
    expect(reported).not.toBe(privateError)
    expect(reported.message).toBe('Account export sharing failed')
    expect(context).toEqual({ tags: { operation: 'account-export', phase: 'share' } })
    expect(JSON.stringify([reported.message, context])).not.toContain('private words')
    expect(mocks.deleteAsync).toHaveBeenCalledWith(
      expect.stringContaining('tides-export-'), { idempotent: true },
    )
  })
})
