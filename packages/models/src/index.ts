export * as Models from './namespace'
export {
  LabelSummary,
  EchoSource,
  EchoesOverview,
  OpenThread,
  OpenThreads,
} from './types/echoes-page'

export {
  LIVE_ANCHOR_MAX_FIX_AGE_MS,
  PLACE_LABEL_MAX_LENGTH,
  REFLECTION_MAX_LENGTH,
  SUN_LIGHT_BUCKET_VALUES,
  isSunLightBucket,
} from './types/mood-entry'
export { OUTBOUND_COORD_GRID_DEG, snapToGrid } from './types/coord-grid'
export { DREAM_TEXT_MAX_LENGTH } from './types/dream-entry'
export {
  ESSAY_ID_MAX_LENGTH,
  ESSAY_ID_PATTERN,
  ESSAY_LOCALES,
  ESSAY_MOOD_WORDS,
  ESSAY_TAGS,
  isEssayTag,
  type EssayLocale,
  type EssayMoodWord,
  type EssayTag,
} from './types/essay'
export {
  CAPABILITY_HEADERS,
  CAPABILITY_HEADER_MAX_LENGTH,
  PLATFORM_FEATURES,
  buildCapabilityHeaders,
  PLATFORM_FEATURE_NAMES,
  isPlatformFeatureAvailable,
  type PlatformFeatureName,
  type SupportedPlatform,
} from './types/platform-features'
export {
  EMAIL_AUTH_CODE_LENGTH,
  EMAIL_AUTH_CODE_TTL_MINUTES,
  EMAIL_AUTH_MAX_ATTEMPTS,
  EMAIL_AUTH_RESEND_INTERVAL_MS,
  EMAIL_PASSWORD_MAX_LENGTH,
  EMAIL_PASSWORD_MIN_LENGTH,
} from './types/auth'
export {
  AWARENESS_CONSENT_VERSIONS,
  type AwarenessConsentVersions,
} from './constants/awareness-consent-versions'
export {
  ACCEPTED_LEGAL_DOCUMENTS_VERSIONS,
  EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS,
  LEGAL_DOCUMENTS_VERSION,
} from './constants/legal-documents-version'

export * from './types/diary'
export * from './types/dream-page'
export { VOICE_LIMITS, type VoiceLocale } from './constants/voice-limits'
