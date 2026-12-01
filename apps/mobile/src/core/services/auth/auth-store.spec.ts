import { beforeEach, describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { authStore } from './auth-store'

const makeUser = (paywallEnabled: boolean): Models.User =>
  ({ id: 'user-1', onboardedAt: '2026-01-01T00:00:00.000Z', paywallEnabled } as unknown as Models.User)

describe('[authStore] profileFresh', () => {
  beforeEach(() => {
    authStore.setGuest()
  })

  it('Given the store just booted, should report profileFresh false', () => {
    expect(authStore.getState().profileFresh).toBe(false)
  })

  it('Given a cache-rendered setAuthed with no prior setProfileFresh call, should keep profileFresh false', () => {
    authStore.setAuthed(makeUser(true))

    expect(authStore.getState().profileFresh).toBe(false)
  })

  it('Given setProfileFresh(true) after a server-confirmed setAuthed, should report profileFresh true', () => {
    authStore.setAuthed(makeUser(true))
    authStore.setProfileFresh(true)

    expect(authStore.getState().profileFresh).toBe(true)
  })

  it('Given profileFresh is true, a later setAuthed (e.g. an optimistic local patch) should not reset it to false', () => {
    authStore.setAuthed(makeUser(true))
    authStore.setProfileFresh(true)
    authStore.setAuthed(makeUser(true))

    expect(authStore.getState().profileFresh).toBe(true)
  })

  it('Given profileFresh is true, signing out should reset it to false for the next session', () => {
    authStore.setAuthed(makeUser(true))
    authStore.setProfileFresh(true)
    authStore.setGuest()

    expect(authStore.getState().profileFresh).toBe(false)
  })

  it('Given profileFresh is true, dropping to authed-pending should reset it to false', () => {
    authStore.setAuthed(makeUser(true))
    authStore.setProfileFresh(true)
    authStore.setAuthedPending()

    expect(authStore.getState().profileFresh).toBe(false)
  })
})

describe('[authStore] session lifetime', () => {
  beforeEach(() => {
    authStore.setGuest()
    authStore.setAuthed(makeUser(false))
  })

  it('Given profile fields change, should keep the session alive', () => {
    const signal = authStore.getSessionSignal()

    authStore.setAuthed(makeUser(true))
    authStore.setProfileFresh(true)

    expect(signal.aborted).toBe(false)
    expect(authStore.getSessionSignal()).toBe(signal)
  })

  it('Given the same account signs out and back in, should retire its previous session', () => {
    const signal = authStore.getSessionSignal()

    authStore.setGuest()
    authStore.setAuthed(makeUser(false))

    expect(signal.aborted).toBe(true)
    expect(authStore.getSessionSignal()).not.toBe(signal)
    expect(authStore.getSessionSignal().aborted).toBe(false)
  })

  it('Given another account replaces this one, should cancel its session immediately', () => {
    const signal = authStore.getSessionSignal()

    authStore.setAuthed({ ...makeUser(false), id: 'user-2' })

    expect(signal.aborted).toBe(true)
    expect(authStore.getSessionSignal().aborted).toBe(false)
  })

  it('Given a session is invalidated before teardown, should stay cancelled through profile refreshes until setAuthed', () => {
    const signal = authStore.getSessionSignal()

    authStore.invalidateSession()
    authStore.setProfileFresh(true)

    expect(signal.aborted).toBe(true)
    expect(authStore.getSessionSignal()).toBe(signal)

    authStore.setAuthed(makeUser(false))

    expect(authStore.getSessionSignal()).not.toBe(signal)
    expect(authStore.getSessionSignal().aborted).toBe(false)
  })
})
