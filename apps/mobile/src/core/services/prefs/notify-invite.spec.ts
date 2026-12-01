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
  return import('./notify-invite')
}

describe('[notify-invite]', () => {
  beforeEach(() => {
    mocks.store.clear()
    mocks.getItemAsync.mockReset()
    mocks.setItemAsync.mockReset()
    mocks.getItemAsync.mockImplementation(async (key) => mocks.store.get(key) ?? null)
    mocks.setItemAsync.mockImplementation(async (key, value) => {
      mocks.store.set(key, value)
    })
  })

  it('Given absent keys, should read neither eligible nor seen', async () => {
    const { readNotifyInviteState } = await load()
    expect(await readNotifyInviteState('u1')).toEqual({ eligible: false, seen: false })
  })

  it('Given eligibility marked, should read eligible and unseen', async () => {
    const { markNotifyInviteEligible, readNotifyInviteState } = await load()
    await markNotifyInviteEligible('u1')
    expect(await readNotifyInviteState('u1')).toEqual({ eligible: true, seen: false })
  })

  it('Given seen marked, should read seen', async () => {
    const { markNotifyInviteEligible, markNotifyInviteSeen, readNotifyInviteState } = await load()
    await markNotifyInviteEligible('u1')
    await markNotifyInviteSeen('u1')
    expect(await readNotifyInviteState('u1')).toEqual({ eligible: true, seen: true })
  })

  it('Given seen persisted by an earlier launch, should read seen', async () => {
    mocks.store.set('tides.notifyInvite.seen.u1', '1')
    const { readNotifyInviteState } = await load()
    expect((await readNotifyInviteState('u1')).seen).toBe(true)
  })

  it('Given two users, should keep their state isolated', async () => {
    const { markNotifyInviteEligible, markNotifyInviteSeen, readNotifyInviteState } = await load()
    await markNotifyInviteEligible('u1')
    await markNotifyInviteSeen('u2')
    expect(await readNotifyInviteState('u1')).toEqual({ eligible: true, seen: false })
    expect(await readNotifyInviteState('u2')).toEqual({ eligible: false, seen: true })
  })

  it('Given a read error, should fail closed as not eligible and seen', async () => {
    mocks.getItemAsync.mockRejectedValue(new Error('keystore'))
    const { readNotifyInviteState } = await load()
    expect(await readNotifyInviteState('u1')).toEqual({ eligible: false, seen: true })
  })

  it('Given a write error on seen, should still read seen this session', async () => {
    mocks.setItemAsync.mockRejectedValue(new Error('keystore'))
    const { markNotifyInviteSeen, readNotifyInviteState } = await load()
    await expect(markNotifyInviteSeen('u1')).resolves.toBeUndefined()
    expect((await readNotifyInviteState('u1')).seen).toBe(true)
  })

  it('Given a write error on eligibility, should not throw and stay ineligible', async () => {
    mocks.setItemAsync.mockRejectedValue(new Error('keystore'))
    const { markNotifyInviteEligible, readNotifyInviteState } = await load()
    await expect(markNotifyInviteEligible('u1')).resolves.toBeUndefined()
    expect((await readNotifyInviteState('u1')).eligible).toBe(false)
  })

  it('Given any marking, should never write the notify prefs key', async () => {
    const { markNotifyInviteEligible, markNotifyInviteSeen } = await load()
    await markNotifyInviteEligible('u1')
    await markNotifyInviteSeen('u1')
    const keys = mocks.setItemAsync.mock.calls.map(([key]) => key)
    expect(keys).not.toContain('tides.notifyPrefs')
  })

  it('Given a user id with unsafe characters, should store under a sanitized key', async () => {
    const { markNotifyInviteEligible } = await load()
    await markNotifyInviteEligible('a/b c')
    expect(mocks.setItemAsync).toHaveBeenCalledWith('tides.notifyInvite.eligible.a_b_c', '1')
  })

  it('Given no choice marker, should read no choice made', async () => {
    const { hasMadeNotifyChoice } = await load()
    expect(await hasMadeNotifyChoice()).toBe(false)
  })

  it('Given the choice marked, should read the choice made', async () => {
    const { markNotifyChoiceMade, hasMadeNotifyChoice } = await load()
    await markNotifyChoiceMade()
    expect(await hasMadeNotifyChoice()).toBe(true)
  })

  it('Given a read error, should read the choice as made', async () => {
    mocks.getItemAsync.mockRejectedValue(new Error('locked'))
    const { hasMadeNotifyChoice } = await load()
    expect(await hasMadeNotifyChoice()).toBe(true)
  })

  it('Given a write error, should not throw when marking the choice', async () => {
    mocks.setItemAsync.mockRejectedValue(new Error('locked'))
    const { markNotifyChoiceMade } = await load()
    await expect(markNotifyChoiceMade()).resolves.toBeUndefined()
  })
})
