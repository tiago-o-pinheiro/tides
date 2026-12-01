import type { TranslationKey } from '@tides/translations'
import type { VoiceSessionState } from '../../../../voice'

export type VoicePanelAction = 'settings' | 'retry' | 'write'
export type VoicePanelOrb = 'idle' | 'disabled' | 'listening' | 'writing'

export type VoicePanelView = {
  orb: VoicePanelOrb | null
  statusKey: TranslationKey | null
  noticeKey: TranslationKey | null
  bodyKey: TranslationKey | null
  denied: boolean
  subKeys: readonly TranslationKey[]
  actions: readonly VoicePanelAction[]
}

type VoicePanelInputs = {
  state: VoiceSessionState
  asking: boolean
  slow: boolean
  timedOut: boolean
}

const BLANK: VoicePanelView = {
  orb: null,
  statusKey: null,
  noticeKey: null,
  bodyKey: null,
  denied: false,
  subKeys: [],
  actions: [],
}

const notice = (
  noticeKey: TranslationKey,
  actions: readonly VoicePanelAction[],
  orb: VoicePanelOrb | null,
): VoicePanelView => ({ ...BLANK, noticeKey, actions, orb })

const errorView = (
  { state }: Pick<VoicePanelInputs, 'state'>,
): VoicePanelView => {
  const canRetry = state.canRetry
  switch (state.error) {
    case 'permission-denied':
      return {
        ...BLANK,
        noticeKey: 'voice.denied.title',
        bodyKey: 'voice.denied.body',
        denied: true,
        actions: ['settings', 'write'],
      }
    case 'offline':
      return canRetry ? notice('voice.offline', ['retry', 'write'], null) : notice('voice.offline', ['write'], 'disabled')
    case 'daily-cap':
      return notice('voice.error.daily', ['write'], null)
    case 'provider':
      return canRetry
        ? notice('voice.error.cloud', ['retry', 'write'], null)
        : notice('voice.error.final', ['write'], 'idle')
    default:
      return notice('voice.error.final', ['write'], 'idle')
  }
}

export const voicePanelViewOf = (inputs: VoicePanelInputs): VoicePanelView => {
  const { state, asking, slow, timedOut } = inputs
  const where: TranslationKey = 'voice.where.cloud'
  if (state.status === 'error') return errorView(inputs)
  if (state.status === 'listening') return { ...BLANK, orb: 'listening', statusKey: 'voice.listening' }
  if (state.status === 'transcribing') {
    if (timedOut) return notice('voice.error.cloud', ['retry', 'write'], null)
    return { ...BLANK, orb: 'writing', statusKey: slow ? 'voice.writing.slow' : 'voice.writing' }
  }
  if (state.status === 'done') {
    const hint: TranslationKey = state.reachedLimit ? 'voice.cap.hint' : 'voice.done.hint'
    return { ...BLANK, orb: 'idle', statusKey: 'voice.done', subKeys: [hint] }
  }
  if (asking) return { ...BLANK, orb: 'disabled', statusKey: 'voice.asking', subKeys: [where] }
  return { ...BLANK, orb: 'idle', statusKey: 'voice.idle', subKeys: [where] }
}
