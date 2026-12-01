export const AWARENESS_CONSENT_VERSIONS = {
  en: { version: 'awareness-consent:1' },
  es: { version: 'awareness-consent:1' },
  'pt-br': { version: 'awareness-consent:1' },
} as const

export type AwarenessConsentVersions = Readonly<
  Record<keyof typeof AWARENESS_CONSENT_VERSIONS, { readonly version: string }>
>
