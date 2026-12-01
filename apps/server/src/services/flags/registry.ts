import { aiSettings } from '../ai/config'
import { AI_PROVIDERS } from '../ai/providers/registry'
import { emailAuthConfig } from '../auth/config'
import { dailyReadingConfig } from '../ai/reading/daily-reading-config'
import { dreamMemoryConfig } from '../day-page/dream-memory-config'
import { entryLabelsConfig } from '../day-page/entry-labels-config'
import { entryReplyConfig } from '../day-page/entry-reply-config'
import { entryReplyAnswerConfig } from '../day-page/entry-reply-answer-config'
import { awarenessConfig } from '../awareness/config'
import { questionsConfig } from '../questions/config'
import { tidesPlusConfig } from '../tides-plus/config'
import { DEFAULT_DAILY_GLOBAL_SECONDS, DEFAULT_MAX_CONCURRENT, voiceConfig } from '../voice/voice-config'
import { weeklySkyImageConfig } from '../weekly-sky-image/weekly-sky-image-config'

export type FlagClass = 'editable' | 'guarded' | 'locked'

export type FlagValue = boolean | string | null

export type FlagSource = 'env' | 'default' | 'derived' | 'constant'

export type FlagSourceReading = { source: FlagSource; sourceNote: string | null }

export type FlagDefinition = {
  readonly key: string
  readonly env: string
  readonly type: 'boolean' | 'string'
  readonly default: FlagValue
  readonly class: FlagClass
  readonly meaning: string
  readonly lockedReason: string | null
  readonly effective: () => FlagValue
  readonly derivedFrom?: () => string | null
}

const isSet = (env: string): boolean => {
  const raw = process.env[env]
  return raw !== undefined && raw.length > 0
}

const onOpenAi = (): boolean => aiSettings().provider === 'openai'

const PROVIDER_REASON = 'Changes a disclosed subprocessor — ships with the privacy docs.'
const MODEL_REASON = 'Cost change — founder sign-off.'

export const FLAG_REGISTRY: readonly FlagDefinition[] = [
  {
    key: 'dreamMemory',
    env: 'DREAM_MEMORY',
    type: 'string',
    default: 'off',
    class: 'guarded',
    meaning:
      'Dream screening and literal labels: off, admins or all; activation requires cost sign-off.',
    lockedReason: null,
    effective: dreamMemoryConfig.mode,
  },
  {
    key: 'awarenessEnabled',
    env: 'AWARENESS_ENABLED',
    type: 'boolean',
    default: false,
    class: 'editable',
    meaning: 'Serves the awareness layer and its consent to the app.',
    lockedReason: null,
    effective: awarenessConfig.enabled,
  },
  {
    key: 'questionsEnabled',
    env: 'QUESTIONS_ENABLED',
    type: 'boolean',
    default: false,
    class: 'editable',
    meaning: 'Serves the question sets and their consent to the app.',
    lockedReason: null,
    effective: questionsConfig.enabled,
  },
  {
    key: 'dailyReading',
    env: 'DAILY_READING',
    type: 'string',
    default: 'off',
    class: 'editable',
    meaning:
      'Who gets the daily reading written by the 2026-10-21 prompt: off, admins (ADMIN_EMAILS only) or all; anything else reads as off.',
    lockedReason: null,
    effective: dailyReadingConfig.mode,
  },
  {
    key: 'entryLabels',
    env: 'ENTRY_LABELS',
    type: 'string',
    default: 'off',
    class: 'editable',
    meaning:
      'Who gets the themes, people and places read from an entry: off, admins (ADMIN_EMAILS only) or all; anything else reads as off.',
    lockedReason: null,
    effective: entryLabelsConfig.mode,
  },
  {
    key: 'entryReply',
    env: 'ENTRY_REPLY',
    type: 'string',
    default: 'off',
    class: 'editable',
    meaning:
      'Who can answer a reading with up to two turns: off, admins (ADMIN_EMAILS only) or all; anything else reads as off.',
    lockedReason: null,
    effective: entryReplyConfig.mode,
  },
  {
    key: 'entryReplyAnswer',
    env: 'ENTRY_REPLY_ANSWER',
    type: 'string',
    default: 'off',
    class: 'guarded',
    meaning:
      'AI answer to the second reply, drawing on labels, earlier words and seen awareness observations; all only with the privacy text that describes it.',
    lockedReason: null,
    effective: entryReplyAnswerConfig.mode,
  },
  {
    key: 'weeklySkyImage',
    env: 'WEEKLY_SKY_IMAGE',
    type: 'string',
    default: 'off',
    class: 'guarded',
    meaning:
      'One shared AI night-sky image a week, with no personal data in the request: off, admins (ADMIN_EMAILS only) or all; all only after the legal ruling.',
    lockedReason: null,
    effective: weeklySkyImageConfig.mode,
  },
  {
    key: 'voiceTranscribe',
    env: 'VOICE_TRANSCRIBE',
    type: 'string',
    default: 'off',
    class: 'guarded',
    meaning:
      'Writes out a spoken entry on OpenAI when the phone cannot do it on the device: off, admins or all; all only with the published privacy text that describes it.',
    lockedReason: null,
    effective: voiceConfig.mode,
  },
  {
    key: 'voiceDailyGlobalSeconds',
    env: 'VOICE_DAILY_GLOBAL_SECONDS',
    type: 'string',
    default: String(DEFAULT_DAILY_GLOBAL_SECONDS),
    class: 'guarded',
    meaning: 'Most seconds of speech the server will write out for everyone in one UTC day; a cost ceiling, about nine dollars a day at the default.',
    lockedReason: null,
    effective: () => String(voiceConfig.dailyGlobalSeconds()),
  },
  {
    key: 'voiceMaxConcurrent',
    env: 'VOICE_MAX_CONCURRENT',
    type: 'string',
    default: String(DEFAULT_MAX_CONCURRENT),
    class: 'guarded',
    meaning: 'Most spoken entries the server writes out at the same moment, for everyone together; a cost bound on unreserved audio.',
    lockedReason: null,
    effective: () => String(voiceConfig.maxConcurrent()),
  },
  {
    key: 'tidesPlusGlimpseEnabled',
    env: 'TIDES_PLUS_GLIMPSE_ENABLED',
    type: 'boolean',
    default: true,
    class: 'editable',
    meaning: 'Lets a free person receive an occasional full Tides+ glimpse.',
    lockedReason: null,
    effective: tidesPlusConfig.glimpseEnabled,
  },
  {
    key: 'emailAuthEnabled',
    env: 'EMAIL_AUTH_ENABLED',
    type: 'boolean',
    default: true,
    class: 'editable',
    meaning: 'Accepts email sign-up and sign-in; off only on an explicit 0, false, no or off.',
    lockedReason: null,
    effective: emailAuthConfig.enabled,
  },
  {
    key: 'tidesPlusPaywallEnabled',
    env: 'TIDES_PLUS_PAYWALL_ENABLED',
    type: 'boolean',
    default: true,
    class: 'guarded',
    meaning: 'Shows the Tides+ paywall; always off while free-while-small is on.',
    lockedReason: null,
    effective: tidesPlusConfig.paywallEnabled,
    derivedFrom: () => (tidesPlusConfig.freeWhileSmall() ? 'TIDES_PLUS_FREE_WHILE_SMALL' : null),
  },
  {
    key: 'tidesPlusFreeWhileSmall',
    env: 'TIDES_PLUS_FREE_WHILE_SMALL',
    type: 'boolean',
    default: false,
    class: 'guarded',
    meaning: 'Gives everyone Tides+ free until the reactivation trigger is met.',
    lockedReason: null,
    effective: tidesPlusConfig.freeWhileSmall,
  },
  {
    key: 'aiProvider',
    env: 'AI_PROVIDER',
    type: 'string',
    default: 'openai',
    class: 'locked',
    meaning: 'The provider every AI call goes to.',
    lockedReason: PROVIDER_REASON,
    effective: () => aiSettings().provider,
  },
  {
    key: 'aiModelLight',
    env: 'AI_MODEL_LIGHT',
    type: 'string',
    default: null,
    class: 'locked',
    meaning: 'Model for the light-effort surfaces; follows the standard model when unset.',
    lockedReason: MODEL_REASON,
    effective: () => aiSettings().models.light,
    derivedFrom: () => (isSet('AI_MODEL_LIGHT') ? null : 'AI_MODEL_STANDARD'),
  },
  {
    key: 'aiModelStandard',
    env: 'AI_MODEL_STANDARD',
    type: 'string',
    default: AI_PROVIDERS.openai.defaultModel ?? null,
    class: 'locked',
    meaning:
      'Model for the standard-effort surfaces; falls back to OPENAI_MODEL, then the provider default.',
    lockedReason: MODEL_REASON,
    effective: () => aiSettings().models.standard,
    derivedFrom: () =>
      !isSet('AI_MODEL_STANDARD') && onOpenAi() && isSet('OPENAI_MODEL') ? 'OPENAI_MODEL' : null,
  },
  {
    key: 'aiModelDeep',
    env: 'AI_MODEL_DEEP',
    type: 'string',
    default: null,
    class: 'locked',
    meaning:
      'Model for the weekly reflection, weekly horoscope and natal story; falls back to OPENAI_MODEL_PREMIUM, then the standard model.',
    lockedReason: MODEL_REASON,
    effective: () => aiSettings().models.deep,
    derivedFrom: () => {
      if (isSet('AI_MODEL_DEEP')) return null
      return onOpenAi() && isSet('OPENAI_MODEL_PREMIUM')
        ? 'OPENAI_MODEL_PREMIUM'
        : 'AI_MODEL_STANDARD'
    },
  },
  {
    key: 'aiModelReading',
    env: 'AI_MODEL_READING',
    type: 'string',
    default: null,
    class: 'locked',
    meaning: 'Model for the daily reading; follows the standard model when unset.',
    lockedReason: MODEL_REASON,
    effective: () => aiSettings().models.reading,
    derivedFrom: () => (isSet('AI_MODEL_READING') ? null : 'AI_MODEL_STANDARD'),
  },
  {
    key: 'aiModelReply',
    env: 'AI_MODEL_REPLY',
    type: 'string',
    default: null,
    class: 'locked',
    meaning: 'Model for the first reply to a reading; follows the standard model when unset.',
    lockedReason: MODEL_REASON,
    effective: () => aiSettings().models.reply,
    derivedFrom: () => (isSet('AI_MODEL_REPLY') ? null : 'AI_MODEL_STANDARD'),
  },
  {
    key: 'aiModelVerify',
    env: 'AI_MODEL_VERIFY',
    type: 'string',
    default: null,
    class: 'locked',
    meaning: 'Model for the reply verifier; follows the light model when unset.',
    lockedReason: MODEL_REASON,
    effective: () => aiSettings().models.verify,
    derivedFrom: () => (isSet('AI_MODEL_VERIFY') ? null : 'AI_MODEL_LIGHT'),
  },
  {
    key: 'aiModelTranscribe',
    env: 'AI_MODEL_TRANSCRIBE',
    type: 'string',
    default: 'gpt-transcribe',
    class: 'locked',
    meaning: 'Model that writes out spoken entries, always on OpenAI.',
    lockedReason: MODEL_REASON,
    effective: voiceConfig.model,
  },
]

export const flagSource = (definition: FlagDefinition): FlagSourceReading => {
  const derivedFrom = definition.derivedFrom?.() ?? null
  if (derivedFrom !== null) return { source: 'derived', sourceNote: derivedFrom }
  return { source: isSet(definition.env) ? 'env' : 'default', sourceNote: null }
}
