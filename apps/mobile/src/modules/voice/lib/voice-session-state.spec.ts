import { describe, expect, it } from 'vitest'
import { IDLE_VOICE_SESSION, reduceVoiceSession } from './voice-session-state'

const listening = reduceVoiceSession(IDLE_VOICE_SESSION, { type: 'listening' })

describe('[reduceVoiceSession]', () => {
  it('Given a final twice, should keep the first and not duplicate', () => {
    const first = reduceVoiceSession(listening, { type: 'final', text: 'hola' })
    expect(reduceVoiceSession(first, { type: 'final', text: 'hola hola' })).toBe(first)
  })

  it('Given the cloud wait, should move listening to transcribing and then done with the exact words', () => {
    const transcribing = reduceVoiceSession(listening, { type: 'transcribing' })
    expect(transcribing.status).toBe('transcribing')
    expect(reduceVoiceSession(transcribing, { type: 'final', text: 'exact words' })).toMatchObject({
      status: 'done',
      text: 'exact words',
    })
  })

  it('Given a retry after a cloud error, should clear the error while transcribing', () => {
    const failed = reduceVoiceSession(listening, { type: 'error', error: 'provider', canRetry: true })
    expect(reduceVoiceSession(failed, { type: 'transcribing' })).toMatchObject({
      status: 'transcribing',
      error: null,
      canRetry: false,
    })
  })

  it('Given the limit reached, should remember it for the UI', () => {
    expect(reduceVoiceSession(listening, { type: 'limit-reached' }).reachedLimit).toBe(true)
  })

  it('Given reset, should return to idle with nothing held, in the same session', () => {
    expect(reduceVoiceSession(listening, { type: 'reset' })).toEqual({ ...IDLE_VOICE_SESSION, session: listening.session })
  })

  it('Given a new recording begun after words were heard, should open a new session holding no earlier words', () => {
    const done = reduceVoiceSession(reduceVoiceSession(IDLE_VOICE_SESSION, { type: 'begin' }), { type: 'final', text: 'hola' })
    const next = reduceVoiceSession(done, { type: 'begin' })

    expect(next).toMatchObject({ status: 'idle', text: '', session: done.session + 1 })
    expect(reduceVoiceSession(next, { type: 'error', error: 'permission-denied', canRetry: false }).text).toBe('')
  })

  it('Given listening, should stay in the session that began it', () => {
    const begun = reduceVoiceSession(IDLE_VOICE_SESSION, { type: 'begin' })
    expect(reduceVoiceSession(begun, { type: 'listening' }).session).toBe(begun.session)
  })
})
