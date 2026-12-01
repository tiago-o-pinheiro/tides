import { type TranslationKey } from '@tides/translations'

export type LegalNoticeBlockRole = 'lead' | 'group' | 'clause' | 'coda'

export type LegalNoticeBlock = {
  id: TranslationKey
  role: LegalNoticeBlockRole
}

export const LEGAL_NOTICE_BLOCKS: readonly LegalNoticeBlock[] = [
  { id: 'legal.notice.lead', role: 'lead' },
  { id: 'legal.notice.privacy.label', role: 'group' },
  { id: 'legal.notice.privacy.usage-page', role: 'clause' },
  { id: 'legal.notice.privacy.health-consent', role: 'clause' },
  { id: 'legal.notice.privacy.awareness', role: 'clause' },
  { id: 'legal.notice.privacy.terms-record', role: 'clause' },
  { id: 'legal.notice.privacy.notifications', role: 'clause' },
  { id: 'legal.notice.privacy.share', role: 'clause' },
  { id: 'legal.notice.privacy.location', role: 'clause' },
  { id: 'legal.notice.privacy.place', role: 'clause' },
  { id: 'legal.notice.privacy.sentry', role: 'clause' },
  { id: 'legal.notice.privacy.apple', role: 'clause' },
  { id: 'legal.notice.privacy.astrology-choice', role: 'clause' },
  { id: 'legal.notice.privacy.ios-journal', role: 'clause' },
  { id: 'legal.notice.privacy.ai-choice', role: 'clause' },
  { id: 'legal.notice.privacy.dreams-essays-health', role: 'clause' },
  { id: 'legal.notice.privacy.us-hosting', role: 'clause' },
  { id: 'legal.notice.privacy.astrology-switch', role: 'clause' },
  { id: 'legal.notice.privacy.birth-removal', role: 'clause' },
  { id: 'legal.notice.privacy.room-sky', role: 'clause' },
  { id: 'legal.notice.privacy.room-sky-limits', role: 'clause' },
  { id: 'legal.notice.privacy.questions', role: 'clause' },
  { id: 'legal.notice.privacy.profiling', role: 'clause' },
  { id: 'legal.notice.privacy.age', role: 'clause' },
  { id: 'legal.notice.privacy.memory-record', role: 'clause' },
  { id: 'legal.notice.privacy.free-while-small', role: 'clause' },
  { id: 'legal.notice.privacy.email-auth', role: 'clause' },
  { id: 'legal.notice.privacy.daily-reading', role: 'clause' },
  { id: 'legal.notice.privacy.day-page', role: 'clause' },
  { id: 'legal.notice.privacy.older-entries', role: 'clause' },
  { id: 'legal.notice.privacy.unsaved-and-hard-day', role: 'clause' },
  { id: 'legal.notice.privacy.weekly-letter', role: 'clause' },
  { id: 'legal.notice.privacy.sky-image', role: 'clause' },
  { id: 'legal.notice.privacy.voice', role: 'clause' },
  { id: 'legal.notice.terms.label', role: 'group' },
  { id: 'legal.notice.terms.accept', role: 'clause' },
  { id: 'legal.notice.terms.consent', role: 'clause' },
  { id: 'legal.notice.terms.ai-uses', role: 'clause' },
  { id: 'legal.notice.terms.age', role: 'clause' },
  { id: 'legal.notice.terms.trial', role: 'clause' },
  { id: 'legal.notice.terms.withdrawal', role: 'clause' },
  { id: 'legal.notice.terms.rename', role: 'clause' },
  { id: 'legal.notice.terms.questions', role: 'clause' },
  { id: 'legal.notice.terms.free-while-small', role: 'clause' },
  { id: 'legal.notice.terms.grandfather', role: 'clause' },
  { id: 'legal.notice.terms.email-auth', role: 'clause' },
  { id: 'legal.notice.deletion', role: 'coda' },
]

const HIDDEN_WHERE_ASTROLOGY_NOT_CARRIED: ReadonlySet<TranslationKey> = new Set([
  'legal.notice.privacy.share',
  'legal.notice.privacy.astrology-choice',
  'legal.notice.privacy.astrology-switch',
  'legal.notice.privacy.birth-removal',
  'legal.notice.privacy.age',
  'legal.notice.privacy.sky-image',
])

const IOS_ONLY_BLOCKS: ReadonlySet<TranslationKey> = new Set([
  'legal.notice.privacy.ios-journal',
  'legal.notice.privacy.ai-choice',
  'legal.notice.privacy.dreams-essays-health',
  'legal.notice.privacy.us-hosting',
  'legal.notice.privacy.weekly-letter',
])

const IOS_VARIANT_OF: Partial<Record<TranslationKey, TranslationKey>> = {
  'legal.notice.privacy.notifications': 'legal.notice.privacy.notifications-ios',
  'legal.notice.privacy.location': 'legal.notice.privacy.location-ios',
  'legal.notice.privacy.room-sky-limits': 'legal.notice.privacy.room-sky-limits-ios',
}

const BIRTH_DETAILS_IOS_BLOCK: LegalNoticeBlock = {
  id: 'legal.notice.privacy.birth-details-ios',
  role: 'clause',
}

type LegalNoticeBlocksParams = {
  astrologyCarried: boolean
  holdsBirthData: boolean
}

export const legalNoticeBlocksFor = ({
  astrologyCarried,
  holdsBirthData,
}: LegalNoticeBlocksParams): readonly LegalNoticeBlock[] => {
  if (astrologyCarried) return LEGAL_NOTICE_BLOCKS.filter((block) => !IOS_ONLY_BLOCKS.has(block.id))
  return LEGAL_NOTICE_BLOCKS.flatMap((block): LegalNoticeBlock[] => {
    if (HIDDEN_WHERE_ASTROLOGY_NOT_CARRIED.has(block.id)) {
      return block.id === 'legal.notice.privacy.astrology-choice' && holdsBirthData
        ? [BIRTH_DETAILS_IOS_BLOCK]
        : []
    }
    const iosVariant = IOS_VARIANT_OF[block.id]
    return [iosVariant === undefined ? block : { ...block, id: iosVariant }]
  })
}

export const LEGAL_NOTICE_BAND_BLOCK_ID: TranslationKey =
  'legal.notice.privacy.notifications'

export const legalNoticeBandBlockIdFor = (astrologyCarried: boolean): TranslationKey =>
  astrologyCarried ? LEGAL_NOTICE_BAND_BLOCK_ID : 'legal.notice.privacy.notifications-ios'

export const roleOfBlock = new Map<string, LegalNoticeBlockRole>(
  [...LEGAL_NOTICE_BLOCKS, BIRTH_DETAILS_IOS_BLOCK].map((block) => [block.id, block.role]),
)
