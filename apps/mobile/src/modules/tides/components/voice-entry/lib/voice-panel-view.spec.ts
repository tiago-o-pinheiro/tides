import { describe, expect, it } from 'vitest'
import type { VoiceSessionState } from '../../../../voice'
import { voicePanelViewOf } from './voice-panel-view'

const state = (overrides: Partial<VoiceSessionState> = {}): VoiceSessionState => ({
  session: 1,
  status: 'idle',
  text: '',
  error: null,
  canRetry: false,
  reachedLimit: false,
  ...overrides,
})

const view = (
  overrides: Partial<Parameters<typeof voicePanelViewOf>[0]> = {},
) =>
  voicePanelViewOf({
    state: state(),
    asking: false,
    slow: false,
    timedOut: false,
    ...overrides,
  })

describe('[voicePanelViewOf]', () => {
  it('Given idle, should invite a tap and name OpenAI in the where-line', () => {
    expect(view()).toMatchObject({ orb: 'idle', statusKey: 'voice.idle', subKeys: ['voice.where.cloud'] })
  })

  it('Given the permission sheet up, should show an inert orb and the where-line', () => {
    expect(view({ asking: true })).toMatchObject({ orb: 'disabled', statusKey: 'voice.asking', subKeys: ['voice.where.cloud'] })
  })

  it('Given listening, should show the listening orb with no sub line', () => {
    expect(view({ state: state({ status: 'listening' }) })).toMatchObject({ orb: 'listening', statusKey: 'voice.listening', subKeys: [] })
  })

  it('Given the cloud wait, should show the writing orb, then the slow line after the delay', () => {
    const transcribing = state({ status: 'transcribing' })
    expect(view({ state: transcribing })).toMatchObject({ orb: 'writing', statusKey: 'voice.writing' })
    expect(view({ state: transcribing, slow: true }).statusKey).toBe('voice.writing.slow')
  })

  it('Given the wait running out, should become the cloud error with a retry and a way to write', () => {
    expect(view({ state: state({ status: 'transcribing' }), timedOut: true })).toMatchObject({
      noticeKey: 'voice.error.cloud',
      actions: ['retry', 'write'],
      orb: null,
    })
  })

  it('Given done, should say it was added and offer the hint', () => {
    expect(view({ state: state({ status: 'done', text: 'x' }) })).toMatchObject({ orb: 'idle', statusKey: 'voice.done', subKeys: ['voice.done.hint'] })
  })

  it('Given done after the five-minute cap, should say so', () => {
    expect(view({ state: state({ status: 'done', reachedLimit: true }) }).subKeys).toEqual(['voice.cap.hint'])
  })

  it('Given done with words past the page limit, should leave the overflow to the page line and say only that the words are in', () => {
    const panel = { state: state({ status: 'done' }), asking: false, slow: false, timedOut: false, overflowed: true } as const
    expect(voicePanelViewOf(panel).subKeys).toEqual(['voice.done.hint'])
  })

  describe('errors', () => {
    const failed = (error: VoiceSessionState['error'], canRetry = false) => view({ state: state({ status: 'error', error, canRetry }) })

    it('Given the microphone denied, should offer Open Settings and Write instead, with no orb', () => {
      expect(failed('permission-denied')).toMatchObject({
        noticeKey: 'voice.denied.title',
        bodyKey: 'voice.denied.body',
        denied: true,
        actions: ['settings', 'write'],
        orb: null,
      })
    })

    it('Given a first cloud failure, should offer one retry and Write instead', () => {
      expect(failed('provider', true)).toMatchObject({ noticeKey: 'voice.error.cloud', actions: ['retry', 'write'], orb: null })
    })

    it('Given the second cloud failure, should say the recording is deleted and let the person speak again', () => {
      expect(failed('provider', false)).toMatchObject({ noticeKey: 'voice.error.final', actions: ['write'], orb: 'idle' })
    })

    it('Given offline with a recording kept, should offer the one retry', () => {
      expect(failed('offline', true)).toMatchObject({ noticeKey: 'voice.offline', actions: ['retry', 'write'], orb: null })
    })

    it('Given offline with nothing to retry, should show a disabled orb and Write instead', () => {
      expect(failed('offline', false)).toMatchObject({ noticeKey: 'voice.offline', actions: ['write'], orb: 'disabled' })
    })

    it('Given the daily cap, should say so without an orb', () => {
      expect(failed('daily-cap')).toMatchObject({ noticeKey: 'voice.error.daily', actions: ['write'], orb: null })
    })

    it.each(['too-long', 'ai-off', 'flag-off'] as const)('Given %s, should end with the final line and Write instead', (error) => {
      expect(failed(error)).toMatchObject({ noticeKey: 'voice.error.final', actions: ['write'] })
    })
  })
})
