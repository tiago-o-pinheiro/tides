import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const store = new Map<string, string>()

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: async () => true,
  getItemAsync: async (key: string) => store.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    store.set(key, value)
  },
  deleteItemAsync: async (key: string) => {
    store.delete(key)
  },
}))

const V1_3 = 'privacy:1.3|terms:1.3'
const V1_2 = 'privacy:1.2|terms:1.2'

const load = async () => {
  vi.resetModules()
  return import('./legal-notice-flag')
}

describe('[legal-notice-flag]', () => {
  beforeEach(() => {
    store.clear()
  })

  it('Given no acknowledgement yet, should read back nothing', async () => {
    const { readLegalNoticeAck } = await load()

    expect(await readLegalNoticeAck('user-a')).toBeNull()
  })

  it('Given an acknowledged version pair, should read that pair back', async () => {
    const { markLegalNoticeAcknowledged, readLegalNoticeAck } = await load()

    await markLegalNoticeAcknowledged('user-a', V1_3)

    expect(await readLegalNoticeAck('user-a')).toBe(V1_3)
  })

  it('Given an older acknowledged pair, should read the old pair rather than a boolean', async () => {
    const { markLegalNoticeAcknowledged, readLegalNoticeAck } = await load()

    await markLegalNoticeAcknowledged('user-a', V1_2)

    expect(await readLegalNoticeAck('user-a')).toBe(V1_2)
    expect(await readLegalNoticeAck('user-a')).not.toBe(V1_3)
  })

  it('Given two accounts on one device, should not let the first acknowledgement cover the second', async () => {
    const { markLegalNoticeAcknowledged, readLegalNoticeAck } = await load()

    await markLegalNoticeAcknowledged('user-a', V1_3)

    expect(await readLegalNoticeAck('user-b')).toBeNull()
  })

  it('Given a user id carrying characters SecureStore rejects, should still persist under a stable key', async () => {
    const { markLegalNoticeAcknowledged, readLegalNoticeAck } = await load()

    await markLegalNoticeAcknowledged('user a/b', V1_3)

    const reread = await load()
    expect(await reread.readLegalNoticeAck('user a/b')).toBe(V1_3)
    expect(await readLegalNoticeAck('user a/b')).toBe(V1_3)
  })

  it('Given a fresh process, should read the pair from storage rather than from memory', async () => {
    const first = await load()
    await first.markLegalNoticeAcknowledged('user-a', V1_3)

    const second = await load()

    expect(await second.readLegalNoticeAck('user-a')).toBe(V1_3)
  })
})
