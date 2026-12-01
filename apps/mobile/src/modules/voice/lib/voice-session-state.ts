import { type VoiceError, type VoiceSessionState } from '../voice.types'

export const IDLE_VOICE_SESSION: VoiceSessionState = {
  session: 0,
  status: 'idle',
  text: '',
  error: null,
  canRetry: false,
  reachedLimit: false,
}

export type VoiceSessionAction =
  | { type: 'begin' }
  | { type: 'listening' }
  | { type: 'transcribing' }
  | { type: 'limit-reached' }
  | { type: 'final'; text: string }
  | { type: 'error'; error: VoiceError; canRetry: boolean }
  | { type: 'reset' }

export const reduceVoiceSession = (
  state: VoiceSessionState,
  action: VoiceSessionAction,
): VoiceSessionState => {
  switch (action.type) {
    case 'begin':
      return { ...IDLE_VOICE_SESSION, session: state.session + 1 }
    case 'listening':
      return { ...IDLE_VOICE_SESSION, session: state.session, status: 'listening' }
    case 'transcribing':
      return { ...state, status: 'transcribing', error: null, canRetry: false }
    case 'limit-reached':
      return { ...state, reachedLimit: true }
    case 'final':
      if (state.status === 'done') return state
      return { ...state, status: 'done', text: action.text, error: null, canRetry: false }
    case 'error':
      return { ...state, status: 'error', error: action.error, canRetry: action.canRetry }
    case 'reset':
      return { ...IDLE_VOICE_SESSION, session: state.session }
  }
}
