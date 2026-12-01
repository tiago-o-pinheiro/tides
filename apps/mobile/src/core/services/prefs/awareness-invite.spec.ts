import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  store: new Map<string, string>(),
  getItemAsync: vi.fn<(key: string) => Promise<string | null>>(),
  setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(),
}))

vi.mock('expo-secure-store', () => ({
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
}))

const load = async () => {
  vi.resetModules()
  return import('./awareness-invite')
}

describe('[awareness-invite]', () => {
  beforeEach(() => {
    mocks.store.clear()
    mocks.getItemAsync.mockReset()
    mocks.setItemAsync.mockReset()
    mocks.getItemAsync.mockImplementation(async (key) => mocks.store.get(key) ?? null)
    mocks.setItemAsync.mockImplementation(async (key, value) => {
      mocks.store.set(key, value)
    })
  })

  it('Given an absent marker, should read not dismissed', async () => {
    const { readAwarenessInviteDismissed } = await load()
    expect(await readAwarenessInviteDismissed('u1')).toBe(false)
  })

  it('Given a dismissal, should read dismissed for that user only', async () => {
    const { markAwarenessInviteDismissed, readAwarenessInviteDismissed } = await load()
    await markAwarenessInviteDismissed('u1')
    expect(await readAwarenessInviteDismissed('u1')).toBe(true)
    expect(await readAwarenessInviteDismissed('u2')).toBe(false)
  })

  it('Given a stored marker in a new session, should read dismissed', async () => {
    const { markAwarenessInviteDismissed } = await load()
    await markAwarenessInviteDismissed('u1')
    const fresh = await load()
    expect(await fresh.readAwarenessInviteDismissed('u1')).toBe(true)
  })

  it('Given an unsafe user id, should store under a sanitised key', async () => {
    const { markAwarenessInviteDismissed } = await load()
    await markAwarenessInviteDismissed('a/b:c')
    expect(mocks.setItemAsync).toHaveBeenCalledWith('tides.awarenessInvite.dismissed.a_b_c', '1')
  })

  it('Given a read failure, should read dismissed', async () => {
    mocks.getItemAsync.mockRejectedValue(new Error('keychain'))
    const { readAwarenessInviteDismissed } = await load()
    expect(await readAwarenessInviteDismissed('u1')).toBe(true)
  })

  it('Given a write failure, should still read dismissed within the session', async () => {
    mocks.setItemAsync.mockRejectedValue(new Error('keychain'))
    const { markAwarenessInviteDismissed, readAwarenessInviteDismissed } = await load()
    await markAwarenessInviteDismissed('u1')
    expect(await readAwarenessInviteDismissed('u1')).toBe(true)
  })
})
