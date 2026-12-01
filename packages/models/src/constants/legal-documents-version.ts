export const LEGAL_DOCUMENTS_VERSION = 'privacy:1.16|terms:1.8'

export const EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS: readonly string[] = ['privacy:1.15|terms:1.8', 'privacy:1.14|terms:1.8', 'privacy:1.13|terms:1.7', 'privacy:1.12|terms:1.7']

export const ACCEPTED_LEGAL_DOCUMENTS_VERSIONS: readonly string[] = [
  LEGAL_DOCUMENTS_VERSION,
  ...EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS,
]
